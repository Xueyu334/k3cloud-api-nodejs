# Repository Guidelines

本文件面向在本仓库工作的开发者和 AI 代理。项目是 `@richrain/k3cloud`：金蝶云星空（K3Cloud）WebAPI 的 Node.js / TypeScript SDK，纯 ESM 包（`"type": "module"`），运行时要求 Node.js ≥22.18.0，本地构建（tsdown）支持 Node.js `^22.18.0 || ^24.11.0 || >=26.0.0`，使用 TypeScript 6.0，许可证为 MulanPSL-2.0。对外文档见 `README.md`。

## 项目结构

- `src/k3cloud.ts`：核心 `K3CloudClient`，集中登录签名、会话生命周期（自动登录、缓存 `sessionId`、心跳校验、并发登录合并、401/403 清理重登）、HTTP 调用与业务接口。
- `src/signedK3Cloud.ts`：`SignedK3CloudClient` 继承 `K3CloudClient`，仅替换请求发送与认证头生成，实现逐请求签名，不登录、不维护会话。
- `src/utils/axios-util.ts`：共享 HTTP 层 `postJson()` 与 `K3CloudHttpError` 错误归类，两个客户端都依赖它。
- `src/types/{request,response,budget}.ts`：配置、请求、响应（含 `WebApiResp<T>`）和预算类型；`src/k3cloudtypes.ts` 只做统一转出。
- `src/index.ts`：唯一公共导出入口。
- `tsdown.config.ts`：tsdown 构建配置（单入口 ESM bundle、类型声明与 source map）；`tsconfig.json` 仅用于 `tsc --noEmit` 类型检查。
- `src/appDemo.ts`：本地调试示例，被 `tsconfig.json` 排除，不进入构建或发布。
- `dist/`：`tsdown` 打包产物（`index.js`、`index.d.ts` 及 source map），不入库，不要手改。

## 常用命令

依赖缺失时先执行 `npm install`。

| 命令 | 用途 |
|------|------|
| `npm run build` | `tsdown` 打包 `src/index.ts` 到 `dist/`，生成 `index.js`、`index.d.ts`、source map |
| `npm run typecheck` | `tsc --noEmit` 类型检查（不产出文件） |
| `npm run check` | `typecheck` + `build`，发布前必跑 |
| `npm run lint` / `npm run lint:fix` | ESLint 检查 / 自动修复（`eslint.config.mjs`） |
| `npm run format` / `npm run format:check` | Prettier 格式化 / 校验（`.prettierrc`） |
| `npm run dev` | 运行 `src/appDemo.ts`（tsx） |
| `npm test` | 占位脚本，固定报错退出，不代表有测试覆盖 |

## 编码规范

- 严格 TypeScript（`strict`、`exactOptionalPropertyTypes`、`noUncheckedIndexedAccess`、`noImplicitReturns`、`noFallthroughCasesInSwitch`），target ES2022，`module` 为 `ESNext`、`moduleResolution` 为 `Bundler`；相对导入省略扩展名，由 tsdown 打包处理。
- 以 Prettier 为准：4 空格、单引号、分号、120 列宽；提交前保持 `npm run lint` 通过。
- 导出类/类型用 `PascalCase`，方法与变量用 `camelCase`；API 方法名对齐 K3Cloud 概念（`loginBySign`、`executeBillQuery`、`switchOrg` 等）。
- 公共 API 显式标注类型；注释和 JSDoc 沿用现有中文风格。
- 不提交真实 `appSec`、账号、账套或 registry 凭据，示例配置通过环境变量注入。

## 公共 API 与 SDK 约束

- `src/index.ts` 是包契约：优先增量改动；未经兼容方案不要重命名或删除已导出符号，请求与响应类型保持向后兼容。
- 导出签名或行为变化时，同步更新 `README.md` 的说明、示例与 API 表。
- 传输、认证、会话和序列化集中在 `src/k3cloud.ts`、`src/signedK3Cloud.ts` 和 `src/utils/axios-util.ts`，不要散落到业务层。
- 不要把 demo 的示例配置或调试代码带进公共包；`npm run build` 必须持续产出完整、干净的 `.d.ts`。

## 认证与会话不变量

`K3CloudClient` 的核心契约是调用方无需手动管理会话：

- 无 `sessionId` 时自动登录；按 `sessionCheckIntervalMs`（默认 30s）节流心跳校验（`BD_Currency` 查询），失效或校验异常时清空会话并重登；并发登录由 `loginPromise` 合并。
- HTTP 401/403 由 `postJson` 的 `onAuthError` 清理 `sessionId`，下一次调用自动重登。
- `orgNum` 不会自动切换组织，需显式调用 `switchOrg()`。
- `SignedK3CloudClient` 每次请求动态生成 `X-Api-*` / `X-Kd-*` 头，签名规则对齐金蝶 Java SDK 8.2.0；`appId` 内嵌 API Secret 的解码、`orgNum` 写入 `X-Kd-Appdata` 的逻辑不要随意改动。

修改登录、重登、心跳或签名逻辑时，必须保持调用方无感，并在代码注释和 `README.md` 中说明行为变化。

## 错误处理

- `postJson()` 将 axios 异常统一转为 `K3CloudHttpError`，按 `network`、`auth`、`server`、`request`、`rate_limit`、`http` 分类，并带 `[网络错误]`、`[认证错误]`、`[服务器错误]`、`[请求错误]`、`[限流错误]`、`[HTTP错误]` 前缀。
- 保留现有分类边界、`cause` 上游上下文和 401/403/429/5xx 的归类，不要吞异常或静默重试。
- 业务接口一般返回 `WebApiResp<T>`，用 `isSuccessfully()` / `getErrorMessage()` 判定；`loginBySign()`、`executeBillQuery()`、`queryBudgetBalance()` 返回原始结果，修改时保持该约定。

## 验证

当前没有自动化测试。改动后至少执行 `npm run check`（类型检查 + 构建），并按改动范围执行 `npm run lint`、`npm run format:check`；涉及运行时行为时通过 `src/appDemo.ts` 验证相关流程，无法连接真实 K3Cloud 时明确说明未实测。后续新增测试放 `test/` 或 `src/__tests__/`，命名 `*.test.ts`。

## 提交与发布

- 提交使用简短前缀：`feat:`、`fix:`、`docs:`、`chore:`、`refactor:`、`update:`；保持提交聚焦，只包含本次任务改动。
- PR 需说明 API 或行为变化、`README.md` 更新情况，以及示例用法；涉及序列化或会话/签名行为时单独标注。
- 发布前：更新版本号 → `npm run check` → 检查 `dist/` 的 `.js`/`.d.ts` → 确认 `publishConfig` 的 registry（当前为 `https://registry.npmjs.org/`）→ `npm publish`（`prepublishOnly` 会自动执行 `npm run check`）。
- 发布内容仅限 `package.json` 的 `files` 字段（`dist`），不得包含 demo 源码或缺失的类型文件。