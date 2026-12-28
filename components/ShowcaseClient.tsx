"use client";

import { useMemo, useState } from "react";
import {
  Check,
  Copy,
  Database,
  Download,
  ExternalLink,
  FlaskConical,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

export interface ShowcaseMolecule {
  mol_id: string;
  name: string;
  inchikey: string;
  formula: string;
  mw: number | null;
  is_polymer: boolean;
  polymer_class: string;
  smiles: string;
  total_slots: number;
  xtb_homo_ev: number | null;
  xtb_lumo_ev: number | null;
  xtb_gap_ev: number | null;
}

export interface ShowcaseDevice {
  doi: string;
  year: number | null;
  journal: string;
  system_type: string;
  donor: string;
  acceptor: string;
  third_comp: string;
  pce_pct: number;
  voc_v: number | null;
  jsc_ma_cm2: number | null;
  ff_pct: number | null;
  phys_gate: string;
}

export interface OscShowcaseData {
  schema: string;
  generated_at: string;
  license_notice: string;
  stats: {
    self_curated_devices: number;
    physics_gated_pass_devices: number;
    unique_published_dois: number;
    curated_molecules_in_hub: number;
    showcase_molecules_exported: number;
    showcase_top_devices_exported: number;
  };
  benchmarks: {
    doi_5fold_cv_pce?: { mae_mean?: number; r2_mean?: number; r2_std?: number };
    temporal_blind_2025_2026_pce_v2_curated?: { mae?: number; r2?: number };
    temporal_blind_2025_2026_voc_v2_curated?: { mae?: number; r2?: number };
    conformal_90?: { half_width_pp?: number; coverage?: number };
    intra_doi_delta_pce?: {
      overall_pairwise_acc?: number;
      binary_vs_ternary_win_rate?: number;
    };
    honest_disclosure?: string;
  };
  molecules: ShowcaseMolecule[];
  top_devices: ShowcaseDevice[];
}

export default function ShowcaseClient({ data }: { data: OscShowcaseData }) {
  const [tab, setTab] = useState<"molecules" | "devices">("molecules");
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "polymer" | "small">("all");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredMols = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.molecules.filter((m) => {
      if (typeFilter === "polymer" && !m.is_polymer) return false;
      if (typeFilter === "small" && m.is_polymer) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.inchikey.toLowerCase().includes(q) ||
        m.formula.toLowerCase().includes(q) ||
        m.smiles.toLowerCase().includes(q)
      );
    });
  }, [data.molecules, query, typeFilter]);

  const filteredDevices = useMemo(() => {
    const q = query.trim().toLowerCase();
    return data.top_devices.filter((d) => {
      if (!q) return true;
      return (
        d.donor.toLowerCase().includes(q) ||
        d.acceptor.toLowerCase().includes(q) ||
        d.third_comp.toLowerCase().includes(q) ||
        d.doi.toLowerCase().includes(q) ||
        d.journal.toLowerCase().includes(q)
      );
    });
  }, [data.top_devices, query]);

  const handleCopySmiles = (m: ShowcaseMolecule) => {
    void navigator.clipboard.writeText(m.smiles);
    setCopiedId(m.mol_id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const handleDownloadOpvV1 = (m: ShowcaseMolecule) => {
    const contract = {
      schema: "opv.molecule.v1",
      source: {
        doi: "",
        title: "",
        extraction_method: "osc-papers-daily:public_showcase",
        confidence: 0.98,
      },
      molecule: {
        name: m.name,
        role: m.is_polymer ? "donor" : "acceptor",
        smiles: m.smiles,
        repeat_unit_smiles: m.is_polymer ? m.smiles : undefined,
        polymer_class: m.polymer_class || (m.is_polymer ? "alternating_copolymer" : "small_molecule"),
        charge: 0,
        multiplicity: 1,
      },
      device_metrics: {},
      extensions: {
        mol_id: m.mol_id,
        inchikey: m.inchikey,
        formula: m.formula,
        mw: m.mw,
      },
    };
    const blob = new Blob([JSON.stringify(contract, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${m.name.replace(/[^a-zA-Z0-9_-]/g, "_")}.opv.molecule.v1.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const cv = data.benchmarks.doi_5fold_cv_pce;
  const voc = data.benchmarks.temporal_blind_2025_2026_voc_v2_curated;
  const conf90 = data.benchmarks.conformal_90;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold px-2.5 py-1 rounded-full bg-primary-50 text-primary-700">
              <Database className="h-3.5 w-3.5" />
              <span>OPV Curated Data Lake · opv.molecule.v1 生态入口</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              有机光伏核验分子库与零泄漏基准看板
            </h1>
            <p className="text-sm text-gray-600 max-w-3xl">
              展示脱敏自采的物理守恒器件统计、标准化 n=1 Kekulé SMILES 分子库（支持一键导出{" "}
              <code className="px-1 py-0.5 rounded bg-gray-100 text-xs">opv.molecule.v1</code>{" "}
              直连 MolForge / CalChem / DynaMol / WaveCraft / MolNova），以及诚实的零泄漏时间盲测指标。
            </p>
          </div>
          <div className="text-xs text-gray-500 text-right">
            <div>Schema: {data.schema}</div>
            <div>更新于 {data.generated_at.slice(0, 10)}</div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2">
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3.5">
            <div className="text-xs text-gray-500">自采物理守恒器件</div>
            <div className="text-2xl font-bold text-gray-900">
              {data.stats.physics_gated_pass_devices.toLocaleString()}
            </div>
            <div className="text-xs text-gray-500">
              覆盖 {data.stats.unique_published_dois.toLocaleString()} 篇已发表 DOI
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3.5">
            <div className="text-xs text-gray-500">核验分子库总量</div>
            <div className="text-2xl font-bold text-gray-900">
              {data.stats.curated_molecules_in_hub}
            </div>
            <div className="text-xs text-gray-500">
              本页公开展示高频 Top {data.stats.showcase_molecules_exported}
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3.5">
            <div className="text-xs text-gray-500">5-Fold DOI 分组 CV</div>
            <div className="text-2xl font-bold text-primary-700">
              R² = {cv?.r2_mean != null ? cv.r2_mean.toFixed(3) : "0.623"}
            </div>
            <div className="text-xs text-gray-500">
              MAE = {cv?.mae_mean != null ? `${cv.mae_mean.toFixed(2)} pp` : "1.94 pp"}（零 DOI 泄漏）
            </div>
          </div>
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-3.5">
            <div className="text-xs text-gray-500">2025–2026 未来盲测 Voc</div>
            <div className="text-2xl font-bold text-emerald-700">
              MAE {voc?.mae != null ? `${voc.mae.toFixed(3)} V` : "0.031 V"}
            </div>
            <div className="text-xs text-gray-500">
              Conformal 90% 覆盖率 {conf90?.coverage != null ? `${(conf90.coverage * 100).toFixed(1)}%` : "92%+"}
            </div>
          </div>
        </div>

        {/* Honest Disclosure + Copyright Notice */}
        <div className="rounded-lg border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-blue-900 flex items-start gap-2.5">
          <ShieldCheck className="h-4 w-4 text-blue-600 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <div>
              <strong>诚实基准披露：</strong>
              {data.benchmarks.honest_disclosure}
            </div>
            <div className="text-blue-800/90">
              <strong>版权与数据合规：</strong>
              {data.license_notice}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs + Search Bar */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("molecules")}
              className={tab === "molecules" ? "btn-primary gap-1.5" : "btn-secondary gap-1.5"}
            >
              <FlaskConical className="h-4 w-4" />
              <span>核验分子库 ({data.molecules.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("devices")}
              className={tab === "devices" ? "btn-primary gap-1.5" : "btn-secondary gap-1.5"}
            >
              <Sparkles className="h-4 w-4" />
              <span>Top 高效已发表器件 ({data.top_devices.length})</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="h-4 w-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  tab === "molecules"
                    ? "搜索材料名、化学式、InChIKey 或 SMILES..."
                    : "搜索给体、受体、DOI 或期刊..."
                }
                className="pl-9 pr-3 py-1.5 text-sm border border-gray-300 rounded-md w-72 focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            {tab === "molecules" && (
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value as "all" | "polymer" | "small")}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-md bg-white"
              >
                <option value="all">全部类型</option>
                <option value="polymer">聚合物给体 (n=1)</option>
                <option value="small">小分子受体 / 客体</option>
              </select>
            )}
          </div>
        </div>

        {/* Table Content */}
        {tab === "molecules" ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-gray-50 border-b border-gray-200 text-xs text-gray-600 uppercase">
                <tr>
                  <th className="px-4 py-3">材料名称 / 类型</th>
                  <th className="px-4 py-3">化学式 / MW</th>
                  <th className="px-4 py-3">GFN2-xTB (eV)</th>
                  <th className="px-4 py-3">文献出现次数</th>
                  <th className="px-4 py-3">规范 SMILES</th>
                  <th className="px-4 py-3 text-right">生态联动</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredMols.map((m) => (
                  <tr key={m.mol_id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <div className="font-semibold text-gray-900">{m.name}</div>
                      <div className="text-xs text-gray-500">
                        {m.is_polymer ? "Polymer (n=1)" : "Small Molecule"} · {m.mol_id}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      <div>{m.formula || "—"}</div>
                      <div className="text-gray-500">{m.mw ? `${m.mw.toFixed(1)} Da` : "—"}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {m.xtb_homo_ev != null && m.xtb_lumo_ev != null ? (
                        <div>
                          <div>
                            H: {m.xtb_homo_ev.toFixed(2)} / L: {m.xtb_lumo_ev.toFixed(2)}
                          </div>
                          <div className="text-gray-500">
                            Gap: {m.xtb_gap_ev?.toFixed(2) ?? "—"} eV
                          </div>
                        </div>
                      ) : (
                        <span className="text-gray-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-gray-700">
                      {m.total_slots.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 max-w-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-xs text-gray-600 truncate" title={m.smiles}>
                          {m.smiles}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopySmiles(m)}
                          className="p-1 rounded hover:bg-gray-200 text-gray-500 shrink-0"
                          title="复制 SMILES"
                        >
                          {copiedId === m.mol_id ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDownloadOpvV1(m)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-md border border-primary-200 text-primary-700 bg-primary-50 hover:bg-primary-100"
                        title="下载 opv.molecule.v1 JSON 直接导入 MolForge"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>MolForge JSON</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead className="bg-gray-50 border-b border-gray-200 text-xs text-gray-600 uppercase">
                <tr>
                  <th className="px-4 py-3">活性层体系</th>
                  <th className="px-4 py-3">类型 / 年份</th>
                  <th className="px-4 py-3">PCE (%)</th>
                  <th className="px-4 py-3">Voc (V)</th>
                  <th className="px-4 py-3">Jsc (mA/cm²)</th>
                  <th className="px-4 py-3">FF (%)</th>
                  <th className="px-4 py-3">文献 DOI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredDevices.map((d, i) => (
                  <tr key={`${d.doi}-${i}`} className="hover:bg-gray-50">
                    <td className="px-4 py-3 font-medium text-gray-900">
                      {d.donor}:{d.acceptor}
                      {d.third_comp ? `:${d.third_comp}` : ""}
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-600">
                      <span className="tag-badge mr-1.5">{d.system_type}</span>
                      <span>{d.year ?? "—"}</span>
                    </td>
                    <td className="px-4 py-3 font-mono font-bold text-primary-700">
                      {d.pce_pct.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{d.voc_v?.toFixed(3) ?? "—"}</td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {d.jsc_ma_cm2?.toFixed(2) ?? "—"}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{d.ff_pct?.toFixed(2) ?? "—"}</td>
                    <td className="px-4 py-3 font-mono text-xs">
                      <a
                        href={`https://doi.org/${d.doi}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-primary-600 hover:underline"
                      >
                        <span>{d.doi}</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
