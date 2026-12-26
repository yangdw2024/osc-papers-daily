# osc-papers-daily 工程与生态协同规范（AGENTS.md）

本文件为接入 `osc-papers-daily` 仓库的 AI 编程 Agent（Antigravity、Codex、Claude Code 等）提供最高执行约束：

1. **零硬编码与零凭据泄露**：严禁在源码、测试、文档或 CI 中写入本机盘符路径、用户名、私网地址或 API Token；外部工具一律通过 `PATH` / 环境变量 / 配置向导动态探测。
2. **真实验证与洁净室合规**：单元测试通过不等于科学正确；所有物理/化学/渲染改动必须附带可复现基准校验或视觉质检；推送前通过 `repo_redlines_audit.py .`（`ERRORS=0`）。

---

<!-- OPV-ECOSYSTEM-GOVERNANCE-V1 -->
## OPV 全链路生态协同与顶刊出图执行规范

> 本仓库属于 **yangdw2024 有机光电（OPV/OSC）8 仓库一体化计算生态**（`osc-papers-daily` → `MolForge` → `CalChem`/外部量化 → `WaveCraft` → `DynaMol`/`GROMACS-GUI`/`GROMACS-Studio`/`LAMMPS` → `MolNova`）。完整架构图、3 份跨仓库 JSON 契约与跨仓执行提示词请务必先阅读 **[`docs/OPV_ECOSYSTEM_BLUEPRINT.md`](docs/OPV_ECOSYSTEM_BLUEPRINT.md)**。

- **本仓库唯一核心定位（`osc-papers-daily`）**：有机太阳能电池（OSC/OPV）顶刊文献追踪、器件指标提取与文献分子结构（PDF/DOCX/图片 → SMILES）标准化上游数据源
- **本仓库必须承担的职责**：
  - 持续追踪 OpenAlex / Crossref / arXiv OSC 文献并提取 PCE / $V_{\mathrm{oc}}$ / $J_{\mathrm{sc}}$ / FF / 活性层给受体材料体系
  - 支持输出标准 `opv.molecule.v1` JSON（关联 DOI、分子名称、Donor/Acceptor/Additive 角色、SMILES 与器件性能）供 `MolForge` 一键导入建库
- **本仓库严禁越界的红线**：
  - 严禁在此仓库内置 3D 构象优化、量化计算或分子动力学引擎
- **跨仓库数据与出图契约**：产出 `opv.molecule.v1` JSON 供 `MolForge` 消费。
- **顶刊出版级出图强制标准（对齐 WaveCraft `ecofig.style.v1` & MolNova `molnova.scene.v1`）**：
  - 2D 图表一律与深色 UI 壳层解耦，默认纯白底 `#FFFFFF`（或 Alpha 透明底 `transparent-pub`），采用 Bold Arial/Helvetica（中文配宋体/微软雅黑）+ 真数学/LaTeX 符号排版（禁代码下划线与 `uppercase` 破坏符号），默认采用 `okabe-ito` / `classic-br` 顶刊色盲友好调色板（禁用 Matplotlib 默认 `tab10`），同步支持 600 DPI PNG/TIFF + 真矢量 SVG + Origin CSV / 三线表导出；
  - 3D 顶刊渲染统一遵循线性色彩空间与 `molnova.scene.v1` 场景移交契约，交由 `MolNova` 输出超越 VMD + Tachyon 质感的 600 DPI 透明/白底高光 AO 大图。
