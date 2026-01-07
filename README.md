# @rich-rain/k3cloud

[English](#english) | [简体中文](#简体中文)

---

<a name="english"></a>
## English

Kingdee K3Cloud WebAPI SDK for TypeScript/Node.js.

### Installation

```bash
npm install @rich-rain/k3cloud
```

### Usage

```typescript
import { K3CloudClient, LoginResult, SaveResult } from '@rich-rain/k3cloud';

const config = {
    serverUrl: 'https://your-k3cloud-server/',
    acctId: 'your-acct-id',
    userName: 'Administrator',
    appId: 'your-app-id',
    appSec: 'your-app-secret',
    lcId: 2052 // Optional, default is 2052 (Simplified Chinese)
};

const client = new K3CloudClient(config);

async function main() {
    // 1. Login (Optional if you rely on auto-login within execute methods, but recommended)
    const loginResult = await client.loginBySign();
    if (loginResult.LoginResultType === 1) {
        console.log("Login Successful!");
    }

    // 2. Save Example
    const saveParams = {
        FormId: "BD_MATERIAL",
        Model: {
            FMATERIALID: 0,
            FCreateOrgId: { FNumber: "100" },
            FUseOrgId: { FNumber: "100" },
            FNumber: "MAT001",
            FName: "Test Material"
            // ... other fields
        }
    };
    
    // Using helper method
    const result = await client.save("BD_MATERIAL", saveParams);
    
    if (result.isSuccessfully()) {
        console.log("Saved Successfully, Id:", result.Result.Id);
    } else {
        console.error("Save Failed:", result.getErrorMessage());
    }
}

main();
```

### Features

- **Type-Safe**: Full TypeScript definitions for Requests and Responses.
- **Authentication**: Supports `LoginBySign` (Signature-based login).
- **Session Management**: Automatically handles SessionId.
- **Helper Methods**: `save`, `batchSave`, `view`, `submit`, `audit`, `unAudit`, `delete`, `executeBillQuery`.
- **Generic Execution**: `execute` method for any K3Cloud API service.

---

<a name="简体中文"></a>
## 简体中文

金蝶云星空 (Kingdee K3Cloud) WebAPI 的 TypeScript/Node.js SDK。

### 安装

```bash
npm install @rich-rain/k3cloud
```

### 使用示例

```typescript
import { K3CloudClient, LoginResult, SaveResult } from '@rich-rain/k3cloud';

const config = {
    serverUrl: 'https://your-k3cloud-server/', // 服务器地址
    acctId: 'your-acct-id',    // 账套ID
    userName: 'Administrator', // 用户名
    appId: 'your-app-id',      // 应用ID
    appSec: 'your-app-secret', // 应用密钥
    lcId: 2052 // 可选，默认为 2052 (简体中文)
};

const client = new K3CloudClient(config);

async function main() {
    // 1. 登录 (可选：调用业务接口时若未登录会自动尝试登录，但建议显式调用)
    const loginResult = await client.loginBySign();
    if (loginResult.LoginResultType === 1) {
        console.log("登录成功！");
    }

    // 2. 保存示例
    const saveParams = {
        FormId: "BD_MATERIAL", // 业务对象表单Id
        Model: {
            FMATERIALID: 0,
            FCreateOrgId: { FNumber: "100" },
            FUseOrgId: { FNumber: "100" },
            FNumber: "MAT001",
            FName: "测试物料"
            // ... 其他字段
        }
    };
    
    // 使用封装的保存方法
    const result = await client.save("BD_MATERIAL", saveParams);
    
    if (result.isSuccessfully()) {
        console.log("保存成功，内码:", result.Result.Id);
    } else {
        console.error("保存失败:", result.getErrorMessage());
    }
}

main();
```

### 功能特性

- **类型安全**: 完整的请求和响应 TypeScript 类型定义。
- **身份验证**: 支持 `LoginBySign` (签名登录)。
- **会话管理**: 自动处理 SessionId。
- **辅助方法**: `save` (保存), `batchSave` (批量保存), `view` (查看), `submit` (提交), `audit` (审核), `unAudit` (反审核), `delete` (删除), `executeBillQuery` (单据查询)。
- **通用调用**: `execute` 方法支持调用任何 K3Cloud API 服务。

## License

Proprietary / UNLICENSED
