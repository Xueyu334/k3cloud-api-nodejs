# @richrain/k3cloud

`@richrain/k3cloud` 是一个面向 Node.js / TypeScript 的金蝶云星空 (K3Cloud) WebAPI SDK，支持 `LoginBySign` 会话认证和逐请求请求头签名认证，并封装了常用单据接口、附件上传和完整类型定义。包以纯 ESM 形式发布。

![TypeScript](https://img.shields.io/badge/TypeScript-6.0-blue.svg)
![Node.js](https://img.shields.io/badge/Node.js-22%2B-43853d.svg)
![License](https://img.shields.io/badge/license-Mulan%20PSL%20v2-blue.svg)

## 特性

- 基于 TypeScript，公开 API 带完整类型定义。
- `K3CloudClient` 支持 `LoginBySign` 会话登录，自动缓存 `sessionId`，并在会话失效时自动重新登录。
- `SignedK3CloudClient` 支持逐请求生成认证请求头，无需登录或维护 Session。
- 内置常用 K3Cloud WebAPI 封装：查询、查看、保存、提交、审核、反审核、删除、分组、组织切换、预算查询、附件上传。
- 错误按网络、认证、服务器、请求、限流等场景统一归类，便于业务侧处理。

## 运行要求

- Node.js ≥22.18.0（SDK 运行时）
- 本地构建使用 tsdown，需 Node.js `^22.18.0 || ^24.11.0 || >=26.0.0`
- TypeScript 6.x
- 包格式为 ESM（`"type": "module"`）

## 安装

```bash
npm install @richrain/k3cloud
```

如果你的环境通过私有 npm 仓库分发依赖，请先在项目或 CI 中配置好 `.npmrc` 的 registry 和认证，再执行安装命令。

本包是纯 ESM 包，首版起不再提供 CommonJS 入口。请使用 `import` 加载；CommonJS 项目需要通过动态 `import('@richrain/k3cloud')` 使用。

## 导出内容

```typescript
import { K3CloudClient, SignedK3CloudClient } from '@richrain/k3cloud';
import type {
    K3CloudConfig,
    BillQueryParams,
    BillSaveParams,
    AttachmentUploadFileParams,
    SwitchOrgParams
} from '@richrain/k3cloud';
```

`src/index.ts` 是稳定导出入口。业务侧应从包根入口导入，不要依赖内部文件路径。

## 快速开始

### 1. 初始化会话客户端

```typescript
import { K3CloudClient } from '@richrain/k3cloud';
import type { K3CloudConfig } from '@richrain/k3cloud';

const config: K3CloudConfig = {
    serverUrl: 'https://your-k3cloud-server/k3cloud/',
    acctId: 'your-acct-id',
    userName: 'Administrator',
    appId: 'your-app-id',
    appSec: 'your-app-secret',
    lcId: 2052,
    axiosTimeout: 60_000,
    sessionCheckIntervalMs: 30_000
};

const client = new K3CloudClient(config);
```

说明：

- `serverUrl` 传 K3Cloud 根地址即可，不需要自己拼接 `.common.kdsvc`。
- `serverUrl` 末尾带不带 `/` 都可以，SDK 会自动处理。
- `axiosTimeout` 默认 `60000` 毫秒。
- `sessionCheckIntervalMs` 默认 `30000` 毫秒。

### 2. 登录认证

```typescript
const loginResult = await client.loginBySign();

if (loginResult.LoginResultType === 1 && loginResult.KDSVCSessionId) {
    console.log('登录成功，SessionId:', loginResult.KDSVCSessionId);
} else {
    console.error('登录失败:', loginResult.Message);
}
```

说明：

- `loginBySign()` 返回原始 `LoginResult`，不是 `WebApiResp`。
- 大多数业务接口会在需要时自动登录，所以显式登录不是必需的。
- 显式登录适合在应用启动阶段提前暴露配置和鉴权问题。
- `client.getSessionId()` 可用于读取当前缓存的 SessionId。

### 3. 请求头签名认证

如果服务端启用了请求头签名认证，可以改用 `SignedK3CloudClient`：

```typescript
import { SignedK3CloudClient } from '@richrain/k3cloud';
import type { K3CloudConfig } from '@richrain/k3cloud';

const config: K3CloudConfig = {
    serverUrl: 'https://your-k3cloud-server/k3cloud/',
    acctId: 'your-acct-id',
    userName: 'Administrator',
    appId: 'your-complete-app-id',
    appSec: 'your-app-secret',
    lcId: 2052,
    orgNum: '100',
    axiosTimeout: 60_000
};

const signedClient = new SignedK3CloudClient(config);
const rows = await signedClient.executeBillQuery({
    FormId: 'BD_MATERIAL',
    FieldKeys: 'FMATERIALID,FNumber,FName',
    FilterString: '',
    Limit: 100
});
```

说明：

- 每次业务请求都会动态生成 `X-Api-*` 和 `X-Kd-*` 认证头。
- 签名规则与金蝶 Java SDK 8.2.0 一致，包括请求路径编码、API Secret 解码和 HmacSHA256 签名格式。
- 不会调用 `LoginBySign`，也不会维护 SessionId 或发送会话心跳。
- `appId` 应填写金蝶云星空提供的完整应用 ID，不要自行截取下划线前后的内容。
- `orgNum` 会参与 `X-Kd-Appdata` 的生成；启用多组织时应填写正确的组织编码。
- 除认证方式外，查询、保存、审核、附件上传等业务方法与 `K3CloudClient` 一致。

下文业务接口示例中的 `client` 默认是前面创建的会话客户端；也可以直接替换为 `signedClient`，业务参数和返回值不变。

### 4. 单据查询

```typescript
import type { BillQueryParams } from '@richrain/k3cloud';

const queryParams: BillQueryParams = {
    FormId: 'BD_MATERIAL',
    FieldKeys: 'FMATERIALID,FNumber,FName,FSpecification',
    FilterString: "FNumber like 'MAT%'",
    OrderString: 'FNumber ASC',
    TopRowCount: 10,
    StartRow: 0,
    Limit: 100
};

const rows = await client.executeBillQuery<string | number>(queryParams);

const materials = rows.map(([id, number, name, specification]) => ({
    id,
    number,
    name,
    specification
}));

console.log(materials);
```

说明：

- `executeBillQuery()` 返回的是二维数组 `Array<Array<T>>`。
- 每一列的顺序与 `FieldKeys` 中字段顺序一致。
- 如果你想要对象数组，需要自行做一次映射。

### 5. 单据保存

```typescript
import type { BillSaveParams } from '@richrain/k3cloud';

const saveParams: BillSaveParams = {
    Model: {
        FMATERIALID: 0,
        FCreateOrgId: { FNumber: '100' },
        FUseOrgId: { FNumber: '100' },
        FNumber: 'MAT001',
        FName: '测试物料',
        FSpecification: '规格型号'
    },
    NeedReturnFields: ['FMATERIALID', 'FNumber']
};

const saveResult = await client.save('BD_MATERIAL', saveParams);

if (saveResult.isSuccessfully()) {
    console.log('保存成功:', saveResult.Result.Id, saveResult.Result.Number);
} else {
    console.error('保存失败:', saveResult.getErrorMessage());
}
```

## 返回值说明

| 方法 | 返回值 | 说明 |
|------|--------|------|
| `K3CloudClient.loginBySign()` | `Promise<LoginResult>` | 原始登录结果 |
| `executeBillQuery()` | `Promise<Array<Array<T>>>` | 原始二维结果集 |
| `queryBudgetBalance()` | `Promise<BudgetBalanceQueryResult>` | 预算查询结果 |
| `view()` / `save()` / `draft()` / `push()` / `batchSave()` / `submit()` / `audit()` / `unAudit()` / `delete()` / `groupSave()` / `groupDelete()` / `uploadAttachment()` / `uploadAttachmentByPath()` / `switchOrg()` | `Promise<WebApiResp<T>>` | 统一包装的业务结果 |

`WebApiResp<T>` 提供两个常用辅助方法：

- `isSuccessfully()`：判断接口是否成功。
- `getErrorMessage()`：把 `ResponseStatus.Errors` 拼成可读字符串。

对于 `ConvertResult`，最终成功判定也只看 `ResponseStatus.IsSuccess`。`ConvertResponseStatus` 仅保留接口原始返回；`ResponseStatus` 失败则必然失败，成功则必然成功。

```typescript
const result = await client.audit('PUR_PurchaseOrder', { Ids: '100001' });

if (!result.isSuccessfully()) {
    console.error(result.getErrorMessage());
}
```

## 会话管理

以下行为仅适用于 `K3CloudClient`：

- 当业务接口调用时，如果当前没有 `sessionId`，会自动触发登录。
- `sessionId` 会缓存在客户端实例内存中。
- SDK 会按 `sessionCheckIntervalMs` 间隔进行会话有效性检查，默认每 `30000` 毫秒检查一次。
- 如果接口返回 `401` 或 `403`，SDK 会清理当前 `sessionId`。
- 下一次业务请求会自动重新登录。
- 同一时刻如果有多个请求同时触发登录，SDK 内部会复用同一个登录 Promise，避免重复登录。

`SignedK3CloudClient` 不执行登录、不缓存 SessionId，也不进行会话有效性检查；每次调用业务接口时都会重新生成认证请求头。

组织切换说明：

- 使用 `K3CloudClient` 时，`orgNum` 不会自动触发组织切换；如果业务依赖组织上下文，请显式调用 `client.switchOrg({ OrgNumber: 'xxx' })`。
- 使用 `SignedK3CloudClient` 时，`orgNum` 会直接参与每次请求的 `X-Kd-Appdata` 认证数据生成。

## 配置项

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| `serverUrl` | `string` | 否 | `https://api.kingdee.com/galaxyapi/` | K3Cloud 根地址 |
| `axiosTimeout` | `number` | 否 | `60000` | 单次 HTTP 请求超时时间，单位毫秒 |
| `acctId` | `string` | 是 | - | 账套 ID |
| `userName` | `string` | 是 | - | 登录用户名 |
| `appId` | `string` | 是 | - | 应用 ID |
| `appSec` | `string` | 是 | - | 应用密钥 |
| `lcId` | `number` | 否 | `2052` | 语言 ID，`2052` 为简体中文 |
| `orgNum` | `string` | 否 | - | 组织编码。签名客户端会写入认证数据；会话客户端不会据此自动切换组织 |
| `sessionCheckIntervalMs` | `number` | 否 | `30000` | 会话客户端的有效性检查间隔，单位毫秒；签名客户端不使用 |

## API 概览

### 客户端与认证

| 方法 | 适用客户端 | 返回值 | 说明 |
|------|------------|--------|------|
| `new K3CloudClient(config)` | - | `K3CloudClient` | 创建 LoginBySign 会话客户端 |
| `new SignedK3CloudClient(config)` | - | `SignedK3CloudClient` | 创建逐请求请求头签名客户端 |
| `getConfig()` | 两者 | `K3CloudConfig` | 获取当前客户端配置 |
| `getSessionId()` | `K3CloudClient` | `string \| null` | 获取当前缓存的 SessionId |
| `loginBySign()` | `K3CloudClient` | `Promise<LoginResult>` | 调用 LoginBySign 会话登录 |
| `buildLoginBySignParams()` | `K3CloudClient` | `any[]` | 构造登录参数，适合调试或排查登录签名问题 |
| `getLoginBySignUrl()` | `K3CloudClient` | `string` | 获取登录接口完整 URL |

### 常用业务接口

| 方法 | 返回值 | 说明 |
|------|--------|------|
| `execute(serviceName, parameters)` | `Promise<any>` | 调用任意自定义服务 |
| `executeBillQuery(params)` | `Promise<Array<Array<T>>>` | 单据查询 |
| `view(formId, params)` | `Promise<WebApiResp<ViewResult<T>>>` | 单据查看 |
| `save(formId, params)` | `Promise<WebApiResp<SaveResult>>` | 单据保存 |
| `draft(formId, params)` | `Promise<WebApiResp<SaveResult>>` | 单据暂存 |
| `push(formId, params)` | `Promise<WebApiResp<ConvertResult>>` | 单据下推 |
| `batchSave(formId, params)` | `Promise<WebApiResp<BatchSaveResult>>` | 批量保存 |
| `submit(formId, params)` | `Promise<WebApiResp<OperatorResult>>` | 单据提交 |
| `audit(formId, params)` | `Promise<WebApiResp<OperatorResult>>` | 单据审核 |
| `unAudit(formId, params)` | `Promise<WebApiResp<OperatorResult>>` | 单据反审核 |
| `delete(formId, params)` | `Promise<WebApiResp<OperatorResult>>` | 单据删除 |
| `groupSave(formId, data)` | `Promise<WebApiResp<GroupSaveResult>>` | 分组保存 |
| `groupDelete(data)` | `Promise<WebApiResp<OperatorResult>>` | 分组删除 |
| `switchOrg(params)` | `Promise<WebApiResp<OperatorResult>>` | 切换组织上下文 |
| `queryBudgetBalance(params)` | `Promise<BudgetBalanceQueryResult>` | 查询预算余额 |

### 附件上传

| 方法 | 返回值 | 说明 |
|------|--------|------|
| `uploadAttachment(params)` | `Promise<WebApiResp<AttachmentUploadResult>>` | 传入 Base64 内容上传附件 |
| `uploadAttachmentByPath(params)` | `Promise<WebApiResp<AttachmentUploadResult>>` | 传入本地文件路径上传附件 |

当前附件上传实现是“整文件一次上传”，不是分片上传。

## 常见接口示例

### 单据查看

```typescript
import type { BillViewParams } from '@richrain/k3cloud';

const viewParams: BillViewParams = {
    Id: '100001',
    CreateOrgId: 100
};

const viewResult = await client.view('BD_MATERIAL', viewParams);

if (viewResult.isSuccessfully()) {
    console.log(viewResult.Result.Result);
} else {
    console.error(viewResult.getErrorMessage());
}
```

### 单据下推

```typescript
import type { PushRequest } from '@richrain/k3cloud';

const pushParams: PushRequest = {
    Numbers: ['XSDD000064'],
    RuleId: 'SaleOrder-DeliveryNotice',
    TargetOrgId: '103',
    IsEnableDefaultRule: false,
    CustomParams: {
        FDATE: '2019-01-25'
    }
};

const pushResult = await client.push('SAL_SaleOrder', pushParams);

if (pushResult.isSuccessfully()) {
    console.log('下推成功');
} else {
    console.error('下推失败:', pushResult.getErrorMessage());
}
```

### 提交、审核、反审核、删除

```typescript
await client.submit('BD_MATERIAL', { Ids: '100001,100002', CreateOrgId: 100 });
await client.audit('BD_MATERIAL', { Ids: '100001,100002', CreateOrgId: 100 });
await client.unAudit('BD_MATERIAL', { Ids: '100001,100002', CreateOrgId: 100 });
await client.delete('BD_MATERIAL', { Ids: '100001,100002', CreateOrgId: 100 });
```

### 批量保存

```typescript
import type { BillBatchSaveParams } from '@richrain/k3cloud';

const batchSaveParams: BillBatchSaveParams = {
    Model: [
        {
            FMATERIALID: 0,
            FCreateOrgId: { FNumber: '100' },
            FUseOrgId: { FNumber: '100' },
            FNumber: 'MAT001',
            FName: '测试物料1'
        },
        {
            FMATERIALID: 0,
            FCreateOrgId: { FNumber: '100' },
            FUseOrgId: { FNumber: '100' },
            FNumber: 'MAT002',
            FName: '测试物料2'
        }
    ],
    NeedReturnFields: ['FMATERIALID', 'FNumber'],
    BatchCount: 2
};

const batchResult = await client.batchSave('BD_MATERIAL', batchSaveParams);

if (batchResult.isSuccessfully()) {
    console.log(batchResult.Result.NeedReturnData);
} else {
    console.error(batchResult.getErrorMessage());
}
```

### 分组保存与删除

```typescript
import type { GroupDeleteData, GroupSaveData } from '@richrain/k3cloud';

const groupData: GroupSaveData = {
    GroupFieldKey: 'FMaterialGroup',
    GroupPkId: 0,
    FParentId: 100,
    FNumber: 'GROUP001',
    FName: '测试分组',
    FDescription: '分组描述'
};

const deleteData: GroupDeleteData = {
    FormId: 'BD_MATERIAL',
    GroupFieldKey: 'FMaterialGroup',
    GroupPkIds: '100001,100002'
};

await client.groupSave('BD_MATERIAL', groupData);
await client.groupDelete(deleteData);
```

### 切换组织上下文

```typescript
import type { SwitchOrgParams } from '@richrain/k3cloud';

const switchParams: SwitchOrgParams = {
    OrgNumber: '102'
};

const switchResult = await client.switchOrg(switchParams);

if (switchResult.isSuccessfully()) {
    console.log('切换组织成功');
} else {
    console.error('切换组织失败:', switchResult.getErrorMessage());
}
```

### 附件上传

直接上传 Base64：

```typescript
import { readFile } from 'node:fs/promises';

const fileBuffer = await readFile('./demo.pdf');

const uploadResult = await client.uploadAttachment({
    FileName: 'demo.pdf',
    FormId: 'BD_MATERIAL',
    InterId: '100001',
    BillNo: 'MAT001',
    SendByte: fileBuffer.toString('base64')
});

if (uploadResult.isSuccessfully()) {
    console.log('附件 FileId:', uploadResult.Result.FileId);
}
```

按本地路径上传：

```typescript
import type { AttachmentUploadFileParams } from '@richrain/k3cloud';

const uploadByPathParams: AttachmentUploadFileParams = {
    filePath: 'D:/files/demo.pdf',
    FormId: 'BD_MATERIAL',
    InterId: '100001',
    BillNo: 'MAT001'
};

const uploadByPathResult = await client.uploadAttachmentByPath(uploadByPathParams);
```

说明：

- `uploadAttachmentByPath()` 会先读取本地文件，再自动转成 Base64 上传。
- 单据头附件通常不需要传 `Entrykey` 和 `EntryinterId`。
- 单据体附件请根据实际单据结构补齐 `Entrykey` 和 `EntryinterId`。

### 预算余额查询

```typescript
import type { BudgetQueryParams } from '@richrain/k3cloud';

const budgetParams: BudgetQueryParams = {
    FormID: 'ER_ExpenseReimb',
    BillNo: 'BXD0001',
    QueryOption: {
        ContianSubmitBill: true,
        ContianSaveReport: true,
        OnlyShowEffectCtrlRule: true
    }
};

const budgetResult = await client.queryBudgetBalance(budgetParams);
console.log(budgetResult);
```

### 通用服务调用

```typescript
const serviceName = 'Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.YourCustomService';
const parameters = ['param1', { key: 'value' }, 123];

const rawResult = await client.execute(serviceName, parameters);
console.log(rawResult);
```

## 默认参数行为

以下方法会在内部补默认值：

- `save()`
- `draft()`
- `push()`
- `batchSave()`
- `uploadAttachment()`

当前会自动补齐的默认字段如下：

| 方法 | 默认行为 |
|------|----------|
| `save()` / `draft()` | `IsDeleteEntry=true`、`IsVerifyBaseDataField=false`、`IsEntryBatchFill=true`、`ValidateFlag=true`、`NumberSearch=true`、`IsAutoAdjustField=false`、`IgnoreInterationFlag=true`、`IsControlPrecision=false`、`ValidateRepeatJson=false` |
| `push()` | `IsEnableDefaultRule=false`、`IsDraftWhenSaveFail=false` |
| `batchSave()` | `NumberSearch=true`、`ValidateFlag=true`、`IsDeleteEntry=true`、`IsEntryBatchFill=true`、`IsVerifyBaseDataField=false`、`IsAutoAdjustField=false`、`IgnoreInterationFlag=true`、`IsControlPrecision=false`、`ValidateRepeatJson=false` |
| `uploadAttachment()` | `IsLast=true` |

如果你显式传入同名字段，会覆盖默认值。

## 错误处理

SDK 会把底层 HTTP / 网络异常转换成普通 `Error` 抛出，推荐通过 `error.message` 前缀区分场景。

```typescript
try {
    const result = await client.save('BD_MATERIAL', saveParams);
    if (!result.isSuccessfully()) {
        console.error(result.getErrorMessage());
    }
} catch (error: any) {
    const message = error?.message ?? String(error);

    if (message.startsWith('[网络错误]')) {
        console.error('网络异常，请检查地址、连通性或超时设置');
    } else if (message.startsWith('[认证错误]')) {
        console.error('认证失败，请检查登录会话或请求头签名配置');
    } else if (message.startsWith('[限流错误]')) {
        console.error('请求过于频繁，请稍后重试');
    } else if (message.startsWith('[服务器错误]')) {
        console.error('K3Cloud 服务端异常');
    } else if (message.startsWith('[请求错误]')) {
        console.error('请求参数或接口调用方式有误');
    } else {
        console.error('未知错误:', message);
    }
}
```

错误前缀约定：

| 前缀 | 含义 | 常见原因 |
|------|------|----------|
| `[网络错误]` | 网络层异常 | 超时、DNS 失败、连接被拒绝 |
| `[认证错误]` | 认证失败或会话失效 | `401`、`403`、Session 过期、请求头签名无效 |
| `[限流错误]` | 请求频率过高 | `429` |
| `[服务器错误]` | 服务器内部异常 | `5xx` |
| `[请求错误]` | 请求本身不合法 | `4xx` 参数错误 |
| `[HTTP错误]` | 其他 HTTP 异常 | 未被单独分类的状态码 |

## 本地开发脚本

```bash
npm run build     # tsdown 打包 src/index.ts 到 dist，生成 .js、.d.ts 与 source map
npm run typecheck # tsc --noEmit 类型检查
npm run check     # 类型检查并构建（typecheck + build）
npm run dev       # 运行 src/appDemo.ts
npm test          # 占位脚本，目前会直接返回错误
```

说明：

- 构建使用 tsdown，产物为单入口 bundle：`dist/index.js` 与 `dist/index.d.ts`。
- `src/appDemo.ts` 仅用于本地调试示例，不属于发布产物。
- 正式发布内容来自 `dist/` 目录。

## 发布说明

发布前建议按以下顺序检查：

1. 更新 `package.json` 中的版本号。
2. 运行 `npm run check`（类型检查 + 构建）。
3. 确认 `dist/` 中的 `.js` 和 `.d.ts` 已更新。
4. 检查目标 registry 配置是否正确。
5. 执行 `npm publish`（`prepublishOnly` 会自动执行 `npm run check`）。

## 安全建议

- 不要把 `appSec`、账号、私有 registry 凭据提交到版本控制系统。
- 推荐通过环境变量注入配置。
- 附件上传会把整个文件读入内存并转成 Base64，超大文件场景应评估内存占用。

```typescript
const config = {
    serverUrl: process.env.K3CLOUD_SERVER_URL,
    acctId: process.env.K3CLOUD_ACCT_ID,
    userName: process.env.K3CLOUD_USERNAME,
    appId: process.env.K3CLOUD_APP_ID,
    appSec: process.env.K3CLOUD_APP_SECRET,
    lcId: 2052
};
```

## 常见问题

### 是否必须先调用 `loginBySign()`？

不是。`K3CloudClient` 会在没有可用 Session 时自动登录；`SignedK3CloudClient` 使用逐请求请求头签名，完全不需要调用 `loginBySign()`。

### 为什么 `executeBillQuery()` 返回二维数组？

因为 SDK 保留了 K3Cloud 查询接口的原始结果结构，字段顺序由 `FieldKeys` 决定。如果你更喜欢对象数组，需要在业务层自行映射。

### 传了 `orgNum` 为什么没有自动切组织？

`K3CloudClient` 不会把 `orgNum` 自动绑定到 `switchOrg()`，需要时请显式调用该方法。`SignedK3CloudClient` 则会把 `orgNum` 写入每次请求的认证数据。

### 附件上传是否支持分片？

当前不支持。现有实现是整文件一次上传。

## 许可证

本项目采用[木兰宽松许可证第 2 版](./LICENSE)（Mulan PSL v2）开源。

该许可证仅适用于本项目代码；使用本 SDK 连接金蝶云星空时，仍需自行准备有效的 K3Cloud 服务端及相应授权环境。
