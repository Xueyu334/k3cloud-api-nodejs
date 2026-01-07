# @rich-rain/k3cloud

金蝶云星空 (Kingdee K3Cloud) WebAPI 的 TypeScript/Node.js SDK

[![npm version](https://img.shields.io/npm/v/@rich-rain/k3cloud.svg)](https://www.npmjs.com/package/@rich-rain/k3cloud)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-blue.svg)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/license-UNLICENSED-red.svg)](./LICENSE)

## 📦 安装

```bash
npm install @rich-rain/k3cloud
```

## ✨ 特性

- 🔒 **类型安全**：完整的 TypeScript 类型定义，提供智能代码提示
- 🔐 **自动认证**：支持签名登录（LoginBySign），自动管理会话
- 🔄 **会话管理**：智能处理 SessionId，认证失败时自动重新登录
- 🛡️ **错误处理**：详细的错误分类（网络错误、认证错误、服务器错误、业务错误）
- 📝 **完整接口**：封装了常用的 K3Cloud WebAPI 操作
- 🌐 **中文支持**：默认支持简体中文（lcId: 2052）

## 🚀 快速开始

### 基础配置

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

### 登录认证

```typescript
// 方式1：显式登录（推荐在应用启动时调用）
const loginResult = await client.loginBySign();
if (loginResult.LoginResultType === 1) {
    console.log("登录成功！SessionId:", loginResult.KDSVCSessionId);
} else {
    console.error("登录失败:", loginResult.Message);
}

// 方式2：自动登录（调用业务接口时如果未登录会自动登录）
// 无需手动调用 loginBySign()，直接调用业务接口即可
```

## 📚 API 文档

### 单据查询 (ExecuteBillQuery)

查询符合条件的单据数据。

```typescript
import type { BillQueryParams } from '@rich-rain/k3cloud';

const queryParams: BillQueryParams = {
    FormId: "BD_MATERIAL",                              // 业务对象表单ID（物料）
    FieldKeys: "FMATERIALID,FNumber,FName,FSpecification", // 需要查询的字段
    FilterString: "FNumber like 'MAT%'",                // 过滤条件
    OrderString: "FNumber ASC",                         // 排序字段
    TopRowCount: 10,                                    // 返回总行数
    StartRow: 0,                                        // 开始行索引
    Limit: 100                                          // 最大行数（不超过10000）
};

const materials = await client.executeBillQuery(queryParams);
console.log(`查询成功，共 ${materials.length} 条记录`);
console.table(materials);
```

**参数说明：**
- `FormId`: 业务对象表单ID（必填）
- `FieldKeys`: 需查询的字段，逗号分隔（必填）
- `FilterString`: 过滤条件，支持SQL语法（可选）
- `OrderString`: 排序字段（可选）
- `TopRowCount`: 返回总行数（可选）
- `StartRow`: 开始行索引，用于分页（可选）
- `Limit`: 最大行数，不能超过10000（可选）

### 单据查看 (View)

查看单据详细信息。

```typescript
import type { BillViewParams } from '@rich-rain/k3cloud';

// 使用内码查看
const viewParams: BillViewParams = {
    Id: "100001",              // 单据内码
    CreateOrgId: 100           // 创建组织内码（可选）
};

// 或使用编码查看
const viewParams2: BillViewParams = {
    Number: "MAT001",          // 单据编码
    CreateOrgId: 100
};

const result = await client.view("BD_MATERIAL", viewParams);

if (result.isSuccessfully()) {
    console.log("查看成功:", result.Result.Result);
} else {
    console.error("查看失败:", result.getErrorMessage());
}
```

### 单据暂存 (Draft)

暂存单个单据（草稿状态）。

```typescript
import type { BillSaveParams } from '@rich-rain/k3cloud';

const draftParams: BillSaveParams = {
    Model: {
        FMATERIALID: 0,                         // 内码，新增时为0
        FCreateOrgId: { FNumber: "100" },       // 创建组织
        FUseOrgId: { FNumber: "100" },          // 使用组织
        FNumber: "MAT001",                      // 物料编码
        FName: "测试物料",                       // 物料名称
        FSpecification: "规格型号",              // 规格
        // ... 其他字段
    },
    NeedReturnFields: ["FMATERIALID", "FNumber"], // 需要返回的字段（可选）
    IsDeleteEntry: true,                        // 是否删除已存在的分录（可选，默认true）
    ValidateFlag: true,                         // 是否验证数据合法性（可选，默认true）
    NumberSearch: true                          // 是否用编码搜索基础资料（可选，默认true）
};

const result = await client.draft("BD_MATERIAL", draftParams);

if (result.isSuccessfully()) {
    console.log("暂存成功！");
    console.log("内码:", result.Result.Id);
    console.log("编码:", result.Result.Number);
} else {
    console.error("暂存失败:", result.getErrorMessage());
}
```

**说明：**
- 暂存接口与保存接口参数完全一致，使用 `BillSaveParams` 类型
- 暂存的单据为草稿状态，可以继续编辑
- 暂存后可以通过保存接口正式保存

### 单据保存 (Save)

保存单个单据。

```typescript
import type { BillSaveParams } from '@rich-rain/k3cloud';

const saveParams: BillSaveParams = {
    Model: {
        FMATERIALID: 0,                         // 内码，新增时为0
        FCreateOrgId: { FNumber: "100" },       // 创建组织
        FUseOrgId: { FNumber: "100" },          // 使用组织
        FNumber: "MAT001",                      // 物料编码
        FName: "测试物料",                       // 物料名称
        FSpecification: "规格型号",              // 规格
        // ... 其他字段
    },
    NeedReturnFields: ["FMATERIALID", "FNumber"], // 需要返回的字段（可选）
    IsDeleteEntry: true,                        // 是否删除已存在的分录（可选，默认true）
    ValidateFlag: true,                         // 是否验证数据合法性（可选，默认true）
    NumberSearch: true                          // 是否用编码搜索基础资料（可选，默认true）
};

const result = await client.save("BD_MATERIAL", saveParams);

if (result.isSuccessfully()) {
    console.log("保存成功！");
    console.log("内码:", result.Result.Id);
    console.log("编码:", result.Result.Number);
} else {
    console.error("保存失败:", result.getErrorMessage());
}
```

### 批量保存 (BatchSave)

批量保存多个单据。

```typescript
import type { BillBatchSaveParams } from '@rich-rain/k3cloud';

const batchSaveParams: BillBatchSaveParams = {
    Model: [
        {
            FMATERIALID: 0,
            FCreateOrgId: { FNumber: "100" },
            FUseOrgId: { FNumber: "100" },
            FNumber: "MAT001",
            FName: "测试物料1"
        },
        {
            FMATERIALID: 0,
            FCreateOrgId: { FNumber: "100" },
            FUseOrgId: { FNumber: "100" },
            FNumber: "MAT002",
            FName: "测试物料2"
        }
    ],
    NeedReturnFields: ["FMATERIALID", "FNumber"],
    BatchCount: 2                               // 服务端开启的线程数（可选）
};

const result = await client.batchSave("BD_MATERIAL", batchSaveParams);

if (result.isSuccessfully()) {
    console.log("批量保存成功！");
    console.log("成功数量:", result.Result.ResponseStatus.SuccessEntitys?.length || 0);
    console.log("失败数量:", result.Result.ResponseStatus.Errors?.length || 0);
} else {
    console.error("批量保存失败:", result.getErrorMessage());
}
```

### 单据提交 (Submit)

提交单据进入审核流程。

```typescript
import type { BillSubmitParams } from '@rich-rain/k3cloud';

const submitParams: BillSubmitParams = {
    Ids: "100001,100002",                       // 单据内码，逗号分隔
    // 或使用编码
    // Numbers: ["MAT001", "MAT002"],           // 单据编码数组
    CreateOrgId: 100,                           // 创建组织内码（可选）
    NetworkCtrl: false,                         // 是否启用网控（可选，默认false）
    IgnoreInterationFlag: true                  // 是否允许忽略交互（可选，默认true）
};

const result = await client.submit("BD_MATERIAL", submitParams);

if (result.isSuccessfully()) {
    console.log("提交成功！");
} else {
    console.error("提交失败:", result.getErrorMessage());
}
```

### 单据审核 (Audit)

审核单据。

```typescript
import type { BillAuditParams } from '@rich-rain/k3cloud';

const auditParams: BillAuditParams = {
    Ids: "100001,100002",                       // 单据内码
    CreateOrgId: 100,                           // 创建组织内码（可选）
    InterationFlags: "STK_InvCheckResult",      // 交互标志，如允许负库存（可选）
    IsVerifyProcInst: true,                     // 是否检验工作流实例（可选，默认true）
    IgnoreInterationFlag: true                  // 是否允许忽略交互（可选，默认true）
};

const result = await client.audit("BD_MATERIAL", auditParams);

if (result.isSuccessfully()) {
    console.log("审核成功！");
} else {
    console.error("审核失败:", result.getErrorMessage());
}
```

### 单据反审核 (UnAudit)

反审核单据。

```typescript
import type { BillUnAuditParams } from '@rich-rain/k3cloud';

const unAuditParams: BillUnAuditParams = {
    Ids: "100001,100002",                       // 单据内码
    CreateOrgId: 100                            // 创建组织内码（可选）
};

const result = await client.unAudit("BD_MATERIAL", unAuditParams);

if (result.isSuccessfully()) {
    console.log("反审核成功！");
} else {
    console.error("反审核失败:", result.getErrorMessage());
}
```

### 单据删除 (Delete)

删除单据。

```typescript
import type { BillDeleteParams } from '@rich-rain/k3cloud';

const deleteParams: BillDeleteParams = {
    Ids: "100001,100002",                       // 单据内码，逗号分隔
    // 或使用编码
    // Numbers: ["MAT001", "MAT002"],           // 单据编码数组
    CreateOrgId: 100,                           // 创建组织内码（可选）
    NetworkCtrl: false                          // 是否启用网控（可选，默认false）
};

const result = await client.delete("BD_MATERIAL", deleteParams);

if (result.isSuccessfully()) {
    console.log("删除成功！");
} else {
    console.error("删除失败:", result.getErrorMessage());
}
```

### 物料分组保存 (GroupSave)

保存物料分组信息。

```typescript
import type { GroupSaveData } from '@rich-rain/k3cloud';

const groupData: GroupSaveData = {
    GroupFieldKey: "FMaterialGroup",            // 分组字段Key（可选）
    GroupPkId: 0,                               // 分组内码，新增时为0，修改时必填
    FParentId: 100,                             // 父分组内码（可选）
    FNumber: "GROUP001",                        // 分组编码（必填，唯一）
    FName: "测试分组",                           // 分组名称（必填）
    FDescription: "分组描述"                     // 分组描述（可选）
};

const result = await client.groupSave("BD_MATERIAL", groupData);

if (result.isSuccessfully()) {
    console.log("分组保存成功！内码:", result.Result.Id);
} else {
    console.error("分组保存失败:", result.getErrorMessage());
}
```

### 物料分组删除 (GroupDelete)

删除物料分组。

```typescript
import type { GroupDeleteData } from '@rich-rain/k3cloud';

const deleteData: GroupDeleteData = {
    FormId: "BD_MATERIAL",                      // 业务对象表单ID（必填）
    GroupFieldKey: "FMaterialGroup",            // 分组字段Key（必填）
    GroupPkIds: "100001,100002"                 // 分组内码，逗号分隔（必填）
};

const result = await client.groupDelete(deleteData);

if (result.isSuccessfully()) {
    console.log("分组删除成功！");
} else {
    console.error("分组删除失败:", result.getErrorMessage());
}
```

### 通用接口调用 (Execute)

调用任何 K3Cloud WebAPI 服务。

```typescript
// 调用自定义服务
const serviceName = "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.YourCustomService";
const parameters = [
    "param1",
    { key: "value" },
    123
];

const result = await client.execute(serviceName, parameters);
console.log("调用结果:", result);
```

## 🛡️ 错误处理

SDK 提供了详细的错误分类，帮助快速定位问题：

```typescript
try {
    const result = await client.save("BD_MATERIAL", saveParams);
    
    if (result.isSuccessfully()) {
        console.log("保存成功！");
    } else {
        console.error("保存失败:", result.getErrorMessage());
    }
} catch (error: any) {
    // 根据错误消息前缀判断错误类型
    if (error.message.startsWith('[网络错误]')) {
        console.error('网络连接问题，请检查服务器地址和网络连接');
        // 处理网络错误...
    } else if (error.message.startsWith('[认证错误]')) {
        console.error('认证失败，会话可能已过期，SDK会自动重新登录');
        // 处理认证错误...
    } else if (error.message.startsWith('[服务器错误]')) {
        console.error('K3Cloud 服务器内部错误，请联系管理员');
        // 处理服务器错误...
    } else if (error.message.startsWith('[请求错误]')) {
        console.error('请求参数有误，请检查参数格式');
        // 处理请求错误...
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

## 📝 完整示例

查看 [`src/appDemo.ts`](./src/appDemo.ts) 获取完整的使用示例。

```bash
# 运行示例（需要先配置正确的服务器信息）
npm start
```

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

## 🔐 安全建议

1. **不要将敏感信息提交到版本控制系统**
   ```typescript
   // 推荐使用环境变量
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
   # .env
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
const result = await client.batchSave("BD_MATERIAL", batchSaveParams);

if (result.Result.ResponseStatus.SuccessEntitys) {
    console.log("成功的记录:", result.Result.ResponseStatus.SuccessEntitys);
}

if (result.Result.ResponseStatus.Errors) {
    console.log("失败的记录:", result.Result.ResponseStatus.Errors);
}
```

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

UNLICENSED - 专有软件

## 📞 联系方式

如有问题或建议，请提交 Issue。

---

**注意**: 本SDK需要有效的 K3Cloud 服务器和授权才能使用。
