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
> 最近更新：**2026-12-11**（累计收录 **55** 篇真实 OSC/OPV 文献 · [订阅 RSS](./public/feed.xml) · [每日 Markdown 归档](./data/daily/2026-12-11.md)）

| 发布日期 | 文献标题 | 期刊 / 来源 | 提取指标 / 体系 | 标签 |
| :--- | :--- | :--- | :--- | :--- |
| 2027-01-01 | [Optimisation of measurement and data analysis of time-resolved X-ray absorption spectroscopy of thin film organic semiconductors](https://doi.org/10.1039/d6fd00089d) | Faraday Discussions | Y6 | 非富勒烯受体 |
| 2027-01-01 | [Tailoring aggregation pathways to narrow excited-state energetic disorder in ternary organic solar cells](https://doi.org/10.1039/d6ee06636d) | Energy & Environmental Science | PM6/L8-BO | 非富勒烯受体, 三元体系 |
| 2027-01-01 | [Thermally driven face-on-to-edge-on reorganization in selenium-engineered A–D–A-type organic semiconductors enables solution-processed single-crystal-like thin films for high-mobility n-type transistors](https://doi.org/10.1039/d6sc07072h) | Chemical Science | — | 非富勒烯受体, 分子动力学与形貌 |
| 2027-01-01 | [Morphology regulation via α-branched side-chain engineering of acceptors in ternary organic solar cells](https://doi.org/10.1039/d6qm01012a) | Materials Chemistry Frontiers | PM6/L8-BO | 非富勒烯受体, 三元体系 |
| 2026-12-10 | [Amphiphilic Interactions in Organic Semiconductors Drive Clustering in Solution](https://doi.org/10.1021/acsami.6c16412) | ACS Applied Materials & Interfaces | PM6/Y6 | 非富勒烯受体, 体相异质结 |
| 2026-12-10 | [Donor and acceptor materials and device architectures for bulk heterojunction organic solar cells and their commercial prospects](https://doi.org/10.1007/s44371-026-01149-8) | Discover Chemistry. | — | 非富勒烯受体, 三元体系 |
| 2026-12-08 | [Low-Voltage Narrowband Near-Infrared Photomultiplication Photodetectors Realized by a Perovskite/Organic Hybrid Architecture](https://doi.org/10.31635/ccschem.026.202608219) | CCS Chemistry | — | 体相异质结, 有机光探测器 |
| 2026-12-08 | [Amine-and phosphate-functionalized graphene in P3HT nanocomposite active layers for solution-processed organic photodetectors](https://doi.org/10.1088/1402-4896/aecc0c) | Physica Scripta | PEDOT:PSS | 非富勒烯受体, 体相异质结 |
| 2026-12-08 | [Pyridine‐Modulated Silver Nanowire Transparent Electrodes for ITO‐Free Thick‐Film Organic Solar Cells](https://doi.org/10.1002/smll.77023) | Small | PCE 9.60% · FF 65.22% | 体相异质结, 界面工程 |
| 2026-12-07 | [Fragment Permutation Approach for Designing Efficient Small-Molecule Materials in Organic Solar Cells](https://doi.org/10.1021/acsaem.6c03065) | ACS Applied Energy Materials | PM6 | 非富勒烯受体, 电荷传输与复合 |
| 2026-12-07 | [Bifacial performance analysis of inverted double-absorber bulk heterojunction solar cells](https://doi.org/10.1016/j.nxener.2026.101238) | Next Energy | — | 非富勒烯受体, 体相异质结 |
| 2026-12-04 | [Decoupling Transparency From Film Thickness: Optical Dilution Using a Transparent Insulator Filler Boosts Light Utilization Efficiency in Thick‐Film Semitransparent Organic Solar Cells](https://doi.org/10.5445/ir/1000199976) | Repository KITopen (Karlsruhe Institute of Technology) | PTQ10 | 体相异质结, 分子动力学与形貌 |
| 2026-12-03 | [Composition-Controlled Charge-Separation Pathways in Langmuir–Schaefer PM6:Y6 Ultrathin Films](https://doi.org/10.1021/acs.langmuir.6c03641) | Langmuir | PM6/Y6 | 非富勒烯受体, 分子动力学与形貌 |
| 2026-12-03 | [Fluorinated Benzothiophene-Terminated Guest Acceptor Improves Donor−Acceptor Intermixing for High-Efficiency and Thermally Stable Organic Photovoltaics](https://doi.org/10.1021/acs.chemmater.6c02397) | Chemistry of Materials | PM6/Y6 | 非富勒烯受体, 三元体系 |
| 2026-12-03 | [Planar-Junction Organic Photovoltaics Incorporating Side-Chain-Engineered Small-Molecule Acceptors as the Third Component Processed with Non-Halogenated Solvent](https://doi.org/10.1021/acsaem.6c02704) | ACS Applied Energy Materials | PM6/Y7/L8-BO | 非富勒烯受体, 三元体系 |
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
