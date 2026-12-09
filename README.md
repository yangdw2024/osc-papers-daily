# OSC Papers Daily

有机太阳能电池文献日报 — 每日自动从 arXiv 与 Semantic Scholar 追踪有机太阳能电池（OSC）领域最新学术论文。

## 功能特性

- 自动从 arXiv（HTTPS API）与 Semantic Scholar 抓取最新论文并去重入库
- 领域智能标签分类（非富勒烯受体、本体异质结、聚合物太阳能电池、器件物理、稳定性等）
- 支持关键词检索、标签筛选与日期排序（内置 PostgREST 过滤器转义与分页边界保护）
- 双存储引擎：生产环境支持 **Supabase PostgreSQL**（见 `supabase-init.sql`），本地无环境变量时自动启用 `.local-data/store.json` 洁净室离线存储
- `/api/fetch-papers` 定时抓取与 `?reset=true` 接口强制校验 `Authorization: Bearer <CRON_SECRET>`

## 快速开始

```bash
npm install
npm test
npm run dev
```

## 部署

详见 [DEPLOY.md](./DEPLOY.md)。

## 许可证

MIT
