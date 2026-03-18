# AI 智能照片管理与人物快速检索共享平台

基于 React + Material UI + NestJS + Prisma 的企业级照片管理 MVP。当前版本优先实现了比赛展示和第一阶段开发所需的核心链路：

- JWT 登录与企业后台布局
- Dashboard 仪表盘
- 用户管理、相册管理、照片管理、人员底库
- AI 自然语言检索原型页
- 照片详情、共享中心、系统日志页
- Swagger 文档与 AI / 人脸识别 mock 接口

## 项目结构

```text
frontend/  React + TypeScript + Vite + Material UI
backend/   NestJS + Prisma Schema + Swagger + Mock MVP API
```

## 快速启动

1. 安装根目录依赖

```bash
npm install
```

2. 前端依赖已经安装，如需重新安装可执行

```bash
cd frontend
npm install
```

3. 后端依赖已经安装，如需重新安装可执行

```bash
cd backend
npm install
```

4. 启动前后端

```bash
npm run dev
```

- 前端地址：[http://localhost:5173](http://localhost:5173)
- 后端地址：[http://localhost:3000/api](http://localhost:3000/api)
- Swagger：[http://localhost:3000/api/docs](http://localhost:3000/api/docs)

## 演示账号

- `admin / Admin@123`
- `chenyan / Upload@123`
- `liwei / Viewer@123`

## 当前实现说明

- 后端已经提供 Prisma Schema，但业务读写当前走全局 mock 数据服务，方便 MVP 演示与前端联调。
- `POST /ai/parse-query`、`POST /ai/face-detect`、`POST /ai/face-match`、`POST /ai/tag-photo` 已预留为 mock AI 接口。
- 照片上传会写入 `backend/uploads/`，并由 NestJS 通过 `/uploads/*` 静态路径提供访问。

## 下一步建议

1. 将 `MockDatabaseService` 逐步替换为 Prisma Repository。
2. 接入 pgvector / Elasticsearch 以支持更高质量的结构化与向量检索。
3. 使用 Python FastAPI 微服务接入 InsightFace / ArcFace 进行真实人脸识别。
4. 将自然语言检索升级为真实 LLM 函数调用或结构化解析服务。
