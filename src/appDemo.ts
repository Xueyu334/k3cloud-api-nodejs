import {K3CloudClient} from './index'; // 在实际使用时，这里应该是 import { K3CloudClient } from '@rich-rain/k3cloud';
import type {BillQueryParams, BillSaveParams, K3CloudConfig} from './k3cloudtypes';

// ==========================================
// K3Cloud SDK 使用示例
// ==========================================

async function main() {
    // 1. 配置信息
    // 请替换为您自己的环境配置
    const config: K3CloudConfig = {
        serverUrl: 'https://your-server-url/k3cloud/', // 您的 K3Cloud 服务器地址
        acctId: 'your-acct-id',                        // 账套ID
        userName: 'Administrator',                     // 用户名
        appId: 'your-app-id',                          // 应用ID
        appSec: 'your-app-secret',                     // 应用密钥
        lcId: 2052                                     // 语言ID (2052: 简体中文)
    };

    // 2. 初始化客户端
    const client = new K3CloudClient(config);
    console.log('Client initialized.');

    try {
        // 3. 登录 (可选，但在执行大量操作前显式登录是个好习惯)
        // 注意：client.execute 等方法内部会自动处理登录，但显式登录可以提前捕获认证错误
        const loginResult = await client.loginBySign();
        if (loginResult.LoginResultType === 1) {
            console.log('Login successful. SessionId:', loginResult.KDSVCSessionId);
        } else {
            console.error('Login failed:', loginResult.Message);
            return;
        }

        // ==========================================
        // 示例 1: 单据查询 (Query)
        // ==========================================
        console.log('\n--- Query Example ---');
        const queryParams: BillQueryParams = {
            FormId: "BD_MATERIAL", // 业务对象表单ID (物料)
            FieldKeys: "FMATERIALID,FNumber,FName,FSpecification", // 查询字段
            FilterString: "FNumber like '%'", // 过滤条件
            OrderString: "FNumber ASC", // 排序
            TopRowCount: 5 // 限制行数
        };

        const materials = await client.executeBillQuery(queryParams);
        console.log(`Query successful. Retrieved ${materials.length} records.`);
        if (materials.length > 0) {
            console.table(materials);
        }


        // ==========================================
        // 示例 2: 单据保存 (Save)
        // ==========================================
        console.log('\n--- Save Example ---');
        // 构建物料数据模型 (仅为示例，字段请根据实际业务调整)
        const materialModel = {
            "FMATERIALID": 0,
            "FCreateOrgId": {"FNumber": "100"},
            "FUseOrgId": {"FNumber": "100"},
            "FNumber": "DEMO_MAT_001",
            "FName": "SDK Demo Material",
            "FSpecification": "Demo Spec"
            // ... 其他必填字段
        };

        const saveParams: BillSaveParams = {
            NeedReturnFields: ["FMATERIALID", "FNumber"], // 保存后需返回的字段
            Model: materialModel
        };

        // 注意：由于是演示环境，这里可能会因为基础资料不存在而报错，这是正常的
        const saveResult = await client.save("BD_MATERIAL", saveParams);

        if (saveResult.isSuccessfully()) {
            console.log('Save successful!');
            console.log('New ID:', saveResult.Result.Id);
            console.log('New Number:', saveResult.Result.Number);
        } else {
            console.error('Save failed:', saveResult.getErrorMessage());
        }

    } catch (error: any) {
        console.error('An error occurred:', error.message || error);
    }
}

// 运行示例
main();
