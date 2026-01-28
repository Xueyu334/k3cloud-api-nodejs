# @rich-rain/k3cloud

金蝶云星空 (Kingdee K3Cloud) WebAPI 的 TypeScript/Node.js SDK

[![npm version](https://img.shields.io/npm/v/@rich-rain/k3cloud.svg)](https://www.npmjs.com/package/@rich-rain/k3cloud)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/license-UNLICENSED-red.svg)](./LICENSE)

## ✨ 亮点

- 🔒 **类型安全**：完整的 TypeScript 类型定义与智能提示
- 🔐 **自动认证**：支持签名登录（LoginBySign），自动管理会话
- 🔄 **会话管理**：Session 过期自动重登
- 🛡️ **错误分类**：网络、认证、服务器、请求、HTTP 错误可区分处理
- 🧩 **接口覆盖**：封装常用 K3Cloud WebAPI 操作
- 🌐 **中文默认**：lcId 默认 2052（简体中文）

## 📦 安装

```bash
npm install @rich-rain/k3cloud
```

## 🚀 快速开始

### 1) 初始化客户端

```typescript
import { K3CloudClient } from '@rich-rain/k3cloud';

const config = {
  serverUrl: 'https://your-k3cloud-server/',  // K3Cloud 服务器地址
  acctId: 'your-acct-id',                     // 账套ID
  userName: 'Administrator',                  // 用户名
  appId: 'your-app-id',                       // 应用ID（在K3Cloud中申请）
  appSec: 'your-app-secret',                  // 应用密钥
  lcId: 2052                                  // 可选，语言ID，默认2052（简体中文）
};

const client = new K3CloudClient(config);
```

### 2) 登录认证

```typescript
// 方式1：显式登录（推荐在应用启动时调用）
const loginResult = await client.loginBySign();
if (loginResult.LoginResultType === 1) {
  console.log('登录成功！SessionId:', loginResult.KDSVCSessionId);
} else {
  console.error('登录失败:', loginResult.Message);
}

// 方式2：自动登录
// 调用业务接口时如未登录，会自动登录，无需手动调用 loginBySign()
```

### 3) 单据查询示例

```typescript
import type { BillQueryParams } from '@rich-rain/k3cloud';

const queryParams: BillQueryParams = {
  FormId: 'BD_MATERIAL',
  FieldKeys: 'FMATERIALID,FNumber,FName,FSpecification',
  FilterString: "FNumber like 'MAT%'",
  OrderString: 'FNumber ASC',
  TopRowCount: 10,
  StartRow: 0,
  Limit: 100
};

const materials = await client.executeBillQuery(queryParams);
console.log(`查询成功，共 ${materials.length} 条记录`);
```

## 📚 API 速览

| 方法 | 说明 |
|------|------|
| `loginBySign()` | 签名登录（获取 Session） |
| `execute()` | 通用服务调用 |
| `executeBillQuery()` | 单据查询 |
| `view()` | 单据查看 |
| `save()` | 单据保存 |
| `draft()` | 单据暂存 |
| `batchSave()` | 批量保存 |
| `submit()` | 单据提交 |
| `audit()` | 单据审核 |
| `unAudit()` | 单据反审核 |
| `delete()` | 单据删除 |
| `groupSave()` | 分组保存（如物料分组） |
| `groupDelete()` | 分组删除 |
| `switchOrg()` | 切换组织上下文 |
| `queryBudgetBalance()` | 预算余额查询 |

## 🔍 常用接口示例

### 单据查看 (View)

```typescript
import type { BillViewParams } from '@rich-rain/k3cloud';

const viewParams: BillViewParams = {
  Id: '100001',
  CreateOrgId: 100
};

const result = await client.view('BD_MATERIAL', viewParams);
if (result.isSuccessfully()) {
  console.log('查看成功:', result.Result.Result);
} else {
  console.error('查看失败:', result.getErrorMessage());
}
```

### 单据保存/暂存 (Save / Draft)

> 暂存与保存参数一致，均使用 `BillSaveParams`。

```typescript
import type { BillSaveParams } from '@rich-rain/k3cloud';

const saveParams: BillSaveParams = {
  Model: {
    FMATERIALID: 0,
    FCreateOrgId: { FNumber: '100' },
    FUseOrgId: { FNumber: '100' },
    FNumber: 'MAT001',
    FName: '测试物料',
    FSpecification: '规格型号'
  },
  NeedReturnFields: ['FMATERIALID', 'FNumber'],
  IsDeleteEntry: true,
  ValidateFlag: true,
  NumberSearch: true
};

const saveResult = await client.save('BD_MATERIAL', saveParams);
const draftResult = await client.draft('BD_MATERIAL', saveParams);
```

### 批量保存 (BatchSave)

```typescript
import type { BillBatchSaveParams } from '@rich-rain/k3cloud';

const batchSaveParams: BillBatchSaveParams = {
  Model: [
    { FMATERIALID: 0, FCreateOrgId: { FNumber: '100' }, FUseOrgId: { FNumber: '100' }, FNumber: 'MAT001', FName: '测试物料1' },
    { FMATERIALID: 0, FCreateOrgId: { FNumber: '100' }, FUseOrgId: { FNumber: '100' }, FNumber: 'MAT002', FName: '测试物料2' }
  ],
  NeedReturnFields: ['FMATERIALID', 'FNumber'],
  BatchCount: 2
};

const batchResult = await client.batchSave('BD_MATERIAL', batchSaveParams);
```

### 审核流程 (Submit / Audit / UnAudit / Delete)

```typescript
import type { BillSubmitParams, BillAuditParams, BillUnAuditParams, BillDeleteParams } from '@rich-rain/k3cloud';

const submitParams: BillSubmitParams = { Ids: '100001,100002', CreateOrgId: 100 };
const auditParams: BillAuditParams = { Ids: '100001,100002', CreateOrgId: 100 };
const unAuditParams: BillUnAuditParams = { Ids: '100001,100002', CreateOrgId: 100 };
const deleteParams: BillDeleteParams = { Ids: '100001,100002', CreateOrgId: 100 };

await client.submit('BD_MATERIAL', submitParams);
await client.audit('BD_MATERIAL', auditParams);
await client.unAudit('BD_MATERIAL', unAuditParams);
await client.delete('BD_MATERIAL', deleteParams);
```

### 分组保存/删除 (GroupSave / GroupDelete)

```typescript
import type { GroupSaveData, GroupDeleteData } from '@rich-rain/k3cloud';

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

### 切换组织上下文 (SwitchOrg)

```typescript
import type { SwitchOrgParams } from '@rich-rain/k3cloud';

const params: SwitchOrgParams = { OrgNumber: '102' };
const result = await client.switchOrg(params);
if (result.isSuccessfully()) {
  console.log('切换成功');
} else {
  console.error('切换失败:', result.getErrorMessage());
}
```

### 预算余额查询 (QueryBudgetBalance)

```typescript
import type { BudgetQueryParams } from '@rich-rain/k3cloud';

const params: BudgetQueryParams = {
  // 根据业务补充参数
};

const result = await client.queryBudgetBalance(params);
console.log(result);
```

### 通用服务调用 (Execute)

```typescript
const serviceName = 'Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.YourCustomService';
const parameters = ['param1', { key: 'value' }, 123];

const result = await client.execute(serviceName, parameters);
console.log('调用结果:', result);
```

## 🛡️ 错误处理

```typescript
try {
  const result = await client.save('BD_MATERIAL', saveParams);
  if (result.isSuccessfully()) {
    console.log('保存成功！');
  } else {
    console.error('保存失败:', result.getErrorMessage());
  }
} catch (error: any) {
  if (error.message.startsWith('[网络错误]')) {
    console.error('网络连接问题，请检查服务器地址和网络连接');
  } else if (error.message.startsWith('[认证错误]')) {
    console.error('认证失败，会话可能已过期，SDK会自动重新登录');
  } else if (error.message.startsWith('[服务器错误]')) {
    console.error('K3Cloud 服务器内部错误，请联系管理员');
  } else if (error.message.startsWith('[请求错误]')) {
    console.error('请求参数有误，请检查参数格式');
  } else {
    console.error('未知错误:', error.message);
  }
}
```

### 错误类型说明

| 错误类型 | 前缀标识 | 说明 | 常见原因 |
|---------|---------|------|---------|
| 网络错误 | `[网络错误]` | 无法连接到服务器 | 服务器地址错误、网络不通、请求超时 |
| 认证错误 | `[认证错误]` | 认证失败或权限不足 | 会话过期、账号密码错误、无权限 |
| 服务器错误 | `[服务器错误]` | K3Cloud 服务器内部错误 | 服务器异常、数据库连接失败 |
| 请求错误 | `[请求错误]` | 请求参数错误 | 参数格式不正确、缺少必填字段 |
| HTTP错误 | `[HTTP错误]` | 其他HTTP错误 | 其他状态码异常 |

## 🔧 配置参数

### K3CloudConfig

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|-----|------|-----|-------|------|
| `serverUrl` | string | 否 | `https://api.kingdee.com/galaxyapi/` | K3Cloud 服务器地址 |
| `acctId` | string | 是 | - | 账套ID |
| `userName` | string | 是 | - | 用户名 |
| `appId` | string | 是 | - | 应用ID |
| `appSec` | string | 是 | - | 应用密钥 |
| `lcId` | number | 否 | `2052` | 语言ID（2052=简体中文） |
| `orgNum` | string | 否 | - | 组织编码（启用多组织时使用） |

## 🧪 脚本

```bash
npm start       # 运行 src/demo.ts
npm run dev     # 运行 src/appDemo.ts
npm run build   # 构建 dist
```

## 📝 示例项目

查看 `src/appDemo.ts` 获取完整用法示例。

## 🔐 安全建议

1. **不要将敏感信息提交到版本控制系统**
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

2. **使用 .env 文件管理配置**
   ```bash
   K3CLOUD_SERVER_URL=https://your-server/
   K3CLOUD_ACCT_ID=your-acct-id
   K3CLOUD_USERNAME=Administrator
   K3CLOUD_APP_ID=your-app-id
   K3CLOUD_APP_SECRET=your-app-secret
   ```

3. **定期更新应用密钥**

## 📋 常见问题

### Q1: 如何获取应用ID和应用密钥？

在 K3Cloud 系统中：
1. 进入【系统管理】→【系统】→【云之家应用管理】
2. 新建应用或选择已有应用
3. 记录应用ID（AppId）和应用密钥（AppSecret）

### Q2: 登录失败怎么办？

检查以下几点：
- 服务器地址是否正确（包含协议 http:// 或 https://）
- 账套ID、用户名、应用ID、应用密钥是否正确
- 网络是否通畅
- K3Cloud 服务是否正常运行

### Q3: 如何处理会话过期？

SDK 会自动处理会话过期问题：
- 检测到认证错误时，自动清除过期的 SessionId
- 下次调用业务接口时会自动重新登录
- 无需手动处理

### Q4: 批量操作时如何处理部分成功？

```typescript
const result = await client.batchSave('BD_MATERIAL', batchSaveParams);

if (result.Result.ResponseStatus.SuccessEntitys) {
  console.log('成功的记录:', result.Result.ResponseStatus.SuccessEntitys);
}

if (result.Result.ResponseStatus.Errors) {
  console.log('失败的记录:', result.Result.ResponseStatus.Errors);
}
```

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

UNLICENSED - 专有软件

---

**注意**: 本SDK需要有效的 K3Cloud 服务器和授权才能使用。
