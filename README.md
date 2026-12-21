# OSC Papers Daily

[![Release](https://img.shields.io/github/v/release/yangdw2024/osc-papers-daily?style=flat-square&color=2563eb&label=Release)](https://github.com/yangdw2024/osc-papers-daily/releases) [![CI](https://img.shields.io/github/actions/workflow/status/yangdw2024/osc-papers-daily/ci.yml?branch=main&style=flat-square&logo=githubactions&logoColor=white&label=CI)](https://github.com/yangdw2024/osc-papers-daily/actions/workflows/ci.yml) [![Website](https://img.shields.io/badge/Website-Live_Portal-2563eb?style=flat-square&logo=githubpages&logoColor=white)](https://yangdw2024.github.io/osc-papers-daily/) [![License](https://img.shields.io/github/license/yangdw2024/osc-papers-daily?style=flat-square)](LICENSE) [![Platform](https://img.shields.io/badge/platform-Windows_%7C_macOS_%7C_Linux-475569?style=flat-square)](https://yangdw2024.github.io/osc-papers-daily/)

有机太阳能电池文献日报 — 零运维每日自动从 **OpenAlex**、**Crossref** 与 **arXiv** 追踪有机太阳能电池（OSC/OPV）顶刊与预印本论文，自动提取器件性能指标（PCE / $V_{\text{oc}}$ / $J_{\text{sc}}$ / FF / 活性层体系），并生成每日 Markdown 归档、RSS 订阅源与可检索 Web 界面。

## 核心特性（v2.0.0）

- **多源学术顶刊覆盖**：接入 **OpenAlex** + **Crossref** + **arXiv**，不再局限于预印本，完整覆盖 *Nature Energy*、*Joule*、*Adv. Mater.*、*Adv. Energy Mater.*、*EES*、*JACS*、*JPCL* 等 OSC 核心期刊。
- **零运维 GitHub Actions 每日更新**：每天北京时间 09:00（`01:00 UTC`）自动抓取、按 DOI/标题智能去重并过滤非光伏噪声，自动提交更新：
  - `data/papers.json`（Git-as-a-Database 完整去重文献库）
  - `data/daily/YYYY-MM-DD.md`（每日 Markdown 文献速览表）
  - `public/feed.xml`（RSS 2.0 订阅源，可直接接入 Obsidian / Feedly / Inoreader）
  - 下方 `README.md` 实时日报表格
- **OSC 器件指标与材料体系自动提取**：从标题和摘要中自动识别 PCE、$V_{\text{oc}}$、$J_{\text{sc}}$、FF 以及常见给/受体材料（PM6、D18、Y6、L8-BO、BTP-eC9 等），并按 12 个 OSC 细分方向自动打标（非富勒烯受体、三元体系、分子动力学与形貌、绿色溶剂、界面工程、稳定性等）。
- **开箱即用 Web 界面 + 可选 Supabase**：本地 `npm run dev` 直接读取 `data/papers.json` 真实文献数据，无需配置数据库即可完整检索；同时也兼容 Supabase PostgreSQL 与受 `CRON_SECRET` 保护的 `/api/fetch-papers` 接口。

## 最新 OSC 文献速览

<!-- OSC-DAILY-START -->
> 最近更新：**2026-12-21**（累计收录 **80** 篇真实 OSC/OPV 文献 · [订阅 RSS](./public/feed.xml) · [每日 Markdown 归档](./data/daily/2026-12-21.md)）

| 发布日期 | 文献标题 | 期刊 / 来源 | 提取指标 / 体系 | 标签 |
| :--- | :--- | :--- | :--- | :--- |
| 2027-01-01 | [What makes a good photoactive monomer: insights from excited state analysis](https://doi.org/10.1039/d6ta07313a) | Journal of Materials Chemistry A | — | 有机光伏综合 |
| 2027-01-01 | [Optimisation of measurement and data analysis of time-resolved X-ray absorption spectroscopy of thin film organic semiconductors](https://doi.org/10.1039/d6fd00089d) | Faraday Discussions | Y6 | 非富勒烯受体 |
| 2027-01-01 | [Substituent-engineered azoquinoline additives for efficient PM6:Y6 ternary organic solar cells](https://doi.org/10.1039/d6lf00192k) | RSC Applied Interfaces | PM6/Y6 | 非富勒烯受体, 三元体系 |
| 2027-01-01 | [Thermally driven face-on-to-edge-on reorganization in selenium-engineered A–D–A-type organic semiconductors enables solution-processed single-crystal-like thin films for high-mobility n-type transistors](https://doi.org/10.1039/d6sc07072h) | Chemical Science | — | 非富勒烯受体, 分子动力学与形貌 |
| 2027-01-01 | [Morphology regulation via α-branched side-chain engineering of acceptors in ternary organic solar cells](https://doi.org/10.1039/d6qm01012a) | Materials Chemistry Frontiers | PM6/L8-BO | 非富勒烯受体, 三元体系 |
| 2027-01-01 | [Tailoring aggregation pathways to narrow excited-state energetic disorder in ternary organic solar cells](https://doi.org/10.1039/d6ee06636d) | Energy & Environmental Science | PM6/L8-BO | 非富勒烯受体, 三元体系 |
| 2027-01-01 | [Diffusion-limited or dissociation-limited charge generation in organic solar cells? II. Role of driving force in exciton and charge-carrier dynamics](https://doi.org/10.1039/d6el00049e) | EES Solar | — | 电荷传输与复合 |
| 2026-12-19 | [“Two‐in‐One” Vinyl‐Bridged Side Chain Locking Suppresses Conformational Relaxation for 20.55% Efficient and Stable Binary Organic Solar Cells](https://doi.org/10.1002/anie-26-23628) | Angewandte Chemie International Edition | D18 | 非富勒烯受体, 电荷传输与复合 |
| 2026-12-18 | [Inverted Polymorphic Dynamics in Bulk Heterojunctions: A Fullerene-Driven Mechanism Governing Stability in Organic Solar Cells](https://doi.org/10.1021/acsami.6c17677) | ACS Applied Materials & Interfaces | PC71BM | 非富勒烯受体, 体相异质结 |
| 2026-12-17 | [Amine- and phosphate-functionalized graphene in P3HT nanocomposite active layers for solution-processed organic photodetectors](https://doi.org/10.1088/1402-4896/aecc0c) | Physica Scripta | PEDOT:PSS | 非富勒烯受体, 体相异质结 |
| 2026-12-16 | [Organic photovoltaic catalyst with intrinsic Co-N4 active sites for enhanced electron transfer and Pt-free solar hydrogen evolution](https://doi.org/10.1016/j.cej.2026.185333) | Chemical Engineering Journal | — | 有机光伏综合 |
| 2026-12-16 | [Asymmetric End‐Capped Acceptors Modulate Nucleation Kinetics for Efficient Ternary Polymer Solar Cells](https://doi.org/10.1002/adfm.80263) | Advanced Functional Materials | PM6 | 三元体系, 体相异质结 |
| 2026-12-16 | [Ferrocene Pendant Engineering Reconciles Local Molecular Packing and Mesoscale Morphology in Organic Solar Cells](https://doi.org/10.1002/adma.76143) | Advanced Materials | PCE 21.00% · D18/L8-BO | 非富勒烯受体, 三元体系 |
| 2026-12-16 | [Integrated Design of Multifunctional Solvent Additives Toward Highly Efficient Organic Solar Cells](https://doi.org/10.1002/adma.76136) | Advanced Materials | PM6/L8-BO/BTP-eC9 | 非富勒烯受体, 体相异质结 |
| 2026-12-15 | [Micro emulsion-assisted formation and thermally driven morphology evolution of P3P6T: PCBM bulk heterojunctions via ultrasonic spray deposition for application in organic solar cells](https://doi.org/10.1007/s10854-026-19120-9) | Journal of Materials Science Materials in Electronics | PCE 2.56% · Voc 0.56 V · Jsc 11.31 mA/cm² · FF 40.4% · PCBM/PEDOT:PSS | 体相异质结, 分子动力学与形貌 |
<!-- OSC-DAILY-END -->

## 快速开始

```bash
npm install
npm run fetch-daily   # 手动立即抓取最新 OpenAlex + Crossref + arXiv 文献
npm test              # 运行单元测试
npm run dev           # 启动本地 Web 检索界面 (http://localhost:3000)
```

## 部署

- **零运维日报模式（推荐）**：直接 Fork 并在 GitHub 仓库开启 Actions，每天自动更新 `README.md`、`data/daily/` 与 `public/feed.xml`。
- **Web 托管模式**：支持部署到 Vercel / Netlify，详见 [DEPLOY.md](./DEPLOY.md)。

## 许可证

MIT

---

## Governance & Resources

- **Interactive Website**: [https://yangdw2024.github.io/osc-papers-daily/](https://yangdw2024.github.io/osc-papers-daily/)
- **Trust & Policies**: [Security Policy](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Code of Conduct](CODE_OF_CONDUCT.md) · [Changelog](CHANGELOG.md)
