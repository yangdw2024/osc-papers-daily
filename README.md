# OSC Papers Daily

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
> 最近更新：**2026-12-09**（累计收录 **47** 篇真实 OSC/OPV 文献 · [订阅 RSS](./public/feed.xml) · [每日 Markdown 归档](./data/daily/2026-12-09.md)）

| 发布日期 | 文献标题 | 期刊 / 来源 | 提取指标 / 体系 | 标签 |
| :--- | :--- | :--- | :--- | :--- |
| 2027-01-01 | [Optimisation of measurement and data analysis of time-resolved X-ray absorption spectroscopy of thin film organic semiconductors](https://doi.org/10.1039/d6fd00089d) | Faraday Discussions | Y6 | 非富勒烯受体 |
| 2027-01-01 | [Morphology Regulation via α-Branched Side-Chain Engineering of Acceptors in Ternary Organic Solar Cells](https://doi.org/10.1039/d6qm01012a) | Materials Chemistry Frontiers | — | 非富勒烯受体, 三元体系 |
| 2026-12-07 | [Fragment Permutation Approach for Designing Efficient Small-Molecule Materials in Organic Solar Cells](https://doi.org/10.1021/acsaem.6c03065) | ACS Applied Energy Materials | PM6 | 非富勒烯受体, 电荷传输与复合 |
| 2026-12-07 | [Bifacial performance analysis of inverted double-absorber bulk heterojunction solar cells](https://doi.org/10.1016/j.nxener.2026.101238) | Next Energy | — | 非富勒烯受体, 体相异质结 |
| 2026-12-04 | [Decoupling Transparency From Film Thickness: Optical Dilution Using a Transparent Insulator Filler Boosts Light Utilization Efficiency in Thick‐Film Semitransparent Organic Solar Cells](https://doi.org/10.5445/ir/1000199976) | Repository KITopen (Karlsruhe Institute of Technology) | PTQ10 | 体相异质结, 分子动力学与形貌 |
| 2026-12-03 | [Composition-Controlled Charge-Separation Pathways in Langmuir–Schaefer PM6:Y6 Ultrathin Films](https://doi.org/10.1021/acs.langmuir.6c03641) | Langmuir | PM6/Y6 | 非富勒烯受体, 分子动力学与形貌 |
| 2026-12-03 | [Fluorinated Benzothiophene-Terminated Guest Acceptor Improves Donor−Acceptor Intermixing for High-Efficiency and Thermally Stable Organic Photovoltaics](https://doi.org/10.1021/acs.chemmater.6c02397) | Chemistry of Materials | PM6/Y6 | 非富勒烯受体, 三元体系 |
| 2026-12-03 | [Planar-Junction Organic Photovoltaics Incorporating Side-Chain-Engineered Small-Molecule Acceptors as the Third Component Processed with Non-Halogenated Solvent](https://doi.org/10.1021/acsaem.6c02704) | ACS Applied Energy Materials | PM6/Y7/L8-BO | 非富勒烯受体, 三元体系 |
| 2026-12-03 | [Novel and Low‐Cost Cathode Interlayers From Trivalent Organophosphorus Compounds for High‐Performance Organic Solar Cells](https://doi.org/10.1002/cssc.71288) | ChemSusChem | PM6/L8-BO | 非富勒烯受体, 体相异质结 |
| 2026-12-03 | [Outcoupling Electrochromism to Semitransparent Organic Photovoltaics for Dynamic Full‐Solar‐Spectrum Management](https://doi.org/10.1002/adma.75977) | Advanced Materials | PCE 11% | 非富勒烯受体, 大面积制备 |
| 2026-12-02 | [Difluorobenzoxadiazole‐Based Polymer Donors with Fibril Network Morphology for High‐Efficiency Organic Solar Cells](https://doi.org/10.1002/adfm.80028) | Advanced Functional Materials | PCE 21.01% | 分子动力学与形貌, 电荷传输与复合 |
| 2026-12-01 | [Suppressing Charge Recombination and Non-Radiative Energy Losses of Non-Fullerene Acceptor-based Organic Solar Cells via a Platinum (II) meso-Tetraphenylporphyrin Complex as a Third Component](https://doi.org/10.1016/j.dyepig.2026.114425) | Dyes and Pigments | — | 非富勒烯受体, 三元体系 |
| 2026-11-30 | [Molecular design strategies of quinoxaline-based Y-series acceptors for high-performance organic solar cells](https://doi.org/10.1007/s13233-026-00570-3) | Macromolecular Research | — | 有机光伏综合 |
| 2026-11-30 | [Poly(Acrylic Acid)‐Mediated Nanoparticle Film Consolidation and Buried‐Interface Modification for Efficient and Stable Water‐Processed Organic Solar Cells](https://doi.org/10.1002/adfm.79749) | Advanced Functional Materials | — | 非富勒烯受体, 界面工程 |
| 2026-11-30 | [Conformational Steric Hindrance of Dimeric Acceptors Modulates Film‐Formation Kinetics to Suppress Energetic Disorder for 20.42% Efficient and Stable Organic Solar Cells](https://doi.org/10.1002/aenm.71896) | Advanced Energy Materials | — | 非富勒烯受体, 三元体系 |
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
