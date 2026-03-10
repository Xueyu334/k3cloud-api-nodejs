import * as crypto from 'crypto';
import {readFile} from 'node:fs/promises';
import {basename} from 'node:path';
import type {
    AttachmentUploadFileParams,
    AttachmentUploadParams,
    AttachmentUploadResult,
    BatchSaveResult,
    BillAuditParams,
    BillBatchSaveParams,
    BillDeleteParams,
    BillQueryParams,
    BillSaveParams,
    BillSubmitParams,
    BillUnAuditParams,
    BillViewParams,
    BudgetBalanceQueryResult,
    BudgetQueryParams,
    ConvertResult,
    GroupDeleteData,
    GroupSaveData,
    GroupSaveResult,
    K3CloudConfig,
    LoginResult,
    OperatorResult,
    PushRequest,
    SaveResult,
    SwitchOrgParams,
    ViewResult
} from './k3cloudtypes';
import {WebApiResp} from './k3cloudtypes';
import {K3CloudHttpError, postJson} from './utils/axios-util';

/**
 * K3CloudClient 是一个用于与金蝶云 K3 Cloud 系统进行交互的客户端类。
 * 该客户端封装了登录、会话管理以及各种业务接口调用功能，支持单据查询、查看、删除、提交、审核、保存和暂存等操作。
 * 客户端内部维护了一个会话状态，并在每次请求前确保已登录，以保证请求的有效性。
 *
 * @author xue yu <xueyuxe@163.com>
 */
export class K3CloudClient {

    private lastSessionCheckAt = 0;

    /**
     * K3CloudConfig 是一个配置对象，用于存储与 K3 Cloud 系统相关的配置信息。
     * 这些配置信息可能包括连接信息、认证凭据、系统参数等，用于在应用程序中与 K3 Cloud 系统进行交互。
     */
    private readonly config: K3CloudConfig;

    /**
     * 当前会话的唯一标识符，用于跟踪用户会话。
     * 如果用户未登录或未建立会话，则该值为 null。
     * @type {string | null}
     */
    private sessionId: string | null = null;

    /**
     * 当前登录操作的 Promise 对象，用于跟踪登录状态。
     * 如果当前没有正在进行的登录操作，则为 null。
     * @type {Promise<LoginResult> | null}
     */
    private loginPromise: Promise<LoginResult> | null = null;

    constructor(config: K3CloudConfig) {
        if (!config.appId) {
            throw new Error('应用ID(AppId)不能为空');
        }
        if (!config.appSec) {
            throw new Error('应用密钥(AppSecret)不能为空');
        }
        if (!config.acctId) {
            throw new Error('账套ID(AcctId)不能为空');
        }
        if (!config.userName) {
            throw new Error('用户名(UserName)不能为空');
        }
        this.config = {
            lcId: 2052,
            serverUrl: 'https://api.kingdee.com/galaxyapi/',
            axiosTimeout: 60_000,
            ...config,
        };
    }


    /**
     * 获取配置信息
     * @return 返回当前的K3Cloud配置对象
     */
    public getConfig(): K3CloudConfig {
        return this.config;
    }

    /**
     * 执行 LoginBySign 登录
     * @returns 登录结果 Promise
     */
    public async loginBySign(): Promise<LoginResult> {
        const url = this.getLoginBySignUrl();
        const parameters = this.buildLoginBySignParams();

        try {
            const result = await postJson<LoginResult>({
                url,
                data: {parameters},
                timeout: this.config.axiosTimeout ?? 60_000
            });
            if (result.LoginResultType === 1 && result.KDSVCSessionId) {
                this.sessionId = result.KDSVCSessionId;
            }
            return result;
        } catch (error) {
            // 如果登录请求本身失败，也应清理已有的（可能是过期的）sessionId
            this.sessionId = null;
            throw error;
        }
    }

    /**
     * 获取当前缓存的 SessionId
     */
    public getSessionId(): string | null {
        return this.sessionId;
    }

    /**
     * 调用业务接口 (通用方法)
     * @param serviceName 服务名称，例如 "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.Save"
     * @param parameters 参数数组
     * @returns 接口返回结果
     * @throws {Error} 网络错误或业务错误
     */
    public async execute(serviceName: string, parameters: any[]): Promise<any> {
        await this.ensureLogin();
        return this.executeRaw(serviceName, parameters);
    }

    /**
     * 单据查询接口
     * @param params 查询参数对象
     * @returns 查询结果 (List<List<Object>>)
     */
    public async executeBillQuery<T = any>(params: BillQueryParams): Promise<Array<Array<T>>> {
        const serviceName = "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.ExecuteBillQuery";
        const parameters = [{
            FormId: params.FormId,
            FieldKeys: params.FieldKeys,
            FilterString: params.FilterString ?? "",
            OrderString: params.OrderString ?? "",
            TopRowCount: params.TopRowCount ?? 0,
            StartRow: params.StartRow ?? 0,
            Limit: params.Limit ?? 0,
            SubSystemId: params.SubSystemId ?? ""
        }];

        return this.execute(serviceName, parameters);
    }

    /**
     * 单据查看接口
     * @param formId 业务对象表单Id
     * @param params 查看参数对象
     * @returns 查看结果
     */
    public async view<T = any>(formId: string, params: BillViewParams): Promise<WebApiResp<ViewResult<T>>> {
        const serviceName = "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.View";
        const parameters = [
            formId,
            this.safeStringify(params)
        ];

        const data = await this.execute(serviceName, parameters);
        return new WebApiResp<ViewResult<T>>(data.Result);
    }

    /**
     * 单据删除接口
     * @param formId 业务对象表单Id
     * @param params 删除参数对象
     * @returns 删除结果
     */
    public async delete(formId: string, params: BillDeleteParams): Promise<WebApiResp<OperatorResult>> {
        const serviceName = "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.Delete";
        const parameters = [
            formId,
            this.safeStringify(params)
        ];

        const data = await this.execute(serviceName, parameters);
        return new WebApiResp<OperatorResult>(data.Result);
    }

    /**
     * 单据提交接口
     * @param formId 业务对象表单Id
     * @param params 提交参数对象
     * @returns 提交结果
     */
    public async submit(formId: string, params: BillSubmitParams): Promise<WebApiResp<OperatorResult>> {
        const serviceName = "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.Submit";
        const parameters = [
            formId,
            this.safeStringify(params)
        ];

        const data = await this.execute(serviceName, parameters);
        return new WebApiResp<OperatorResult>(data.Result);
    }

    /**
     * 单据审核接口
     * @param formId 业务对象表单Id
     * @param params 审核参数对象
     * @returns 审核结果
     */
    public async audit(formId: string, params: BillAuditParams): Promise<WebApiResp<OperatorResult>> {
        const serviceName = "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.Audit";
        const parameters = [
            formId,
            this.safeStringify(params)
        ];

        const data = await this.execute(serviceName, parameters);
        return new WebApiResp<OperatorResult>(data.Result);
    }

    /**
     * 批量保存接口
     * @param formId 业务对象表单Id
     * @param params 批量保存参数对象
     * @returns 批量保存结果
     */
    public async batchSave(formId: string, params: BillBatchSaveParams): Promise<WebApiResp<BatchSaveResult>> {
        const serviceName = "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.BatchSave";

        // 处理默认值
        const actualParams: BillBatchSaveParams = {
            NumberSearch: true,
            ValidateFlag: true,
            IsDeleteEntry: true,
            IsEntryBatchFill: true,
            IsVerifyBaseDataField: false,
            IsAutoAdjustField: false,
            IgnoreInterationFlag: true,
            IsControlPrecision: false,
            ValidateRepeatJson: false,
            ...params
        };

        const parameters = [
            formId,
            this.safeStringify(actualParams)
        ];

        const data = await this.execute(serviceName, parameters);
        // 注意：BatchSave 返回的结构中，外层 Result 下面直接是 ResponseStatus 和 NeedReturnData
        // data.Result 就是 BatchSaveResult 结构
        return new WebApiResp<BatchSaveResult>(data.Result);
    }

    /**
     * 单个保存接口
     * @param formId 业务对象表单Id
     * @param params 保存参数对象
     * @returns 保存结果
     */
    public async save(formId: string, params: BillSaveParams): Promise<WebApiResp<SaveResult>> {
        const serviceName = "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.Save";

        // 处理默认值
        const actualParams: BillSaveParams = {
            IsDeleteEntry: true,
            IsVerifyBaseDataField: false,
            IsEntryBatchFill: true,
            ValidateFlag: true,
            NumberSearch: true,
            IsAutoAdjustField: false,
            IgnoreInterationFlag: true,
            IsControlPrecision: false,
            ValidateRepeatJson: false,
            ...params
        };

        const parameters = [
            formId,
            this.safeStringify(actualParams)
        ];

        const data = await this.execute(serviceName, parameters);
        return new WebApiResp<SaveResult>(data.Result);
    }

    /**
     * 单据暂存接口
     * @param formId 业务对象表单Id
     * @param params 暂存参数对象（与保存参数一致）
     * @returns 暂存结果
     */
    public async draft(formId: string, params: BillSaveParams): Promise<WebApiResp<SaveResult>> {
        const serviceName = "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.Draft";

        // 处理默认值（与 save 方法保持一致）
        const actualParams: BillSaveParams = {
            IsDeleteEntry: true,
            IsVerifyBaseDataField: false,
            IsEntryBatchFill: true,
            ValidateFlag: true,
            NumberSearch: true,
            IsAutoAdjustField: false,
            IgnoreInterationFlag: true,
            IsControlPrecision: false,
            ValidateRepeatJson: false,
            ...params
        };

        const parameters = [
            formId,
            this.safeStringify(actualParams)
        ];

        const data = await this.execute(serviceName, parameters);
        return new WebApiResp<SaveResult>(data.Result);
    }

    /**
     * 单据下推接口
     * @param formId 源单据表单Id
     * @param params 下推参数对象
     * @returns 下推结果
     */
    public async push(formId: string, params: PushRequest): Promise<WebApiResp<ConvertResult>> {
        const serviceName = "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.Push";

        const actualParams: PushRequest = {
            IsEnableDefaultRule: false,
            IsDraftWhenSaveFail: false,
            ...params
        };

        const parameters = [
            formId,
            this.safeStringify(actualParams)
        ];

        const data = await this.execute(serviceName, parameters);
        return new WebApiResp<ConvertResult>(data.Result);
    }

    /**
     * 单据反审核接口
     * @param formId 业务对象表单Id
     * @param params 反审核参数对象
     * @returns 反审核结果
     */
    public async unAudit(formId: string, params: BillUnAuditParams): Promise<WebApiResp<OperatorResult>> {
        const serviceName = "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.UnAudit";
        const parameters = [
            formId,
            this.safeStringify(params)
        ];

        const data = await this.execute(serviceName, parameters);
        return new WebApiResp<OperatorResult>(data.Result);
    }

    /**
     * 物料分组保存接口
     * @param formId 业务对象表单Id
     * @param data 分组数据对象
     * @returns 保存结果
     */
    public async groupSave(formId: string, data: GroupSaveData): Promise<WebApiResp<GroupSaveResult>> {
        const serviceName = "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.GroupSave";
        const parameters = [
            formId,
            this.safeStringify(data)
        ];

        const result = await this.execute(serviceName, parameters);
        return new WebApiResp<GroupSaveResult>(result.Result);
    }

    /**
     * 物料分组删除接口
     * @param data 分组删除数据对象
     * @returns 删除结果
     */
    public async groupDelete(data: GroupDeleteData): Promise<WebApiResp<OperatorResult>> {
        const serviceName = "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.GroupDelete";
        const parameters = [
            this.safeStringify(data)
        ];

        const result = await this.execute(serviceName, parameters);
        return new WebApiResp<OperatorResult>(result.Result);
    }

    /**
     * 附件上传接口（整文件一次上传）。
     * 该方法要求调用方自行提供 Base64 编码后的文件内容。
     *
     * 官方文档中的服务名写法为 AttachmentUpLoad，此处按官方写法调用。
     *
     * @param params 附件上传参数
     * @returns 上传结果，成功时通常可从 Result.FileId 中拿到文件 Id
     */
    public async uploadAttachment(params: AttachmentUploadParams): Promise<WebApiResp<AttachmentUploadResult>> {
        const serviceName = "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.AttachmentUpLoad";
        const actualParams: AttachmentUploadParams = {
            IsLast: true,
            ...params
        };
        const parameters = [
            this.safeStringify(actualParams)
        ];

        const result = await this.execute(serviceName, parameters);
        return new WebApiResp<AttachmentUploadResult>(result.Result);
    }

    /**
     * 按本地文件路径上传附件（整文件一次上传）。
     * 方法内部会读取文件并自动转为 Base64。
     *
     * @param params 文件路径上传参数
     * @returns 上传结果
     */
    public async uploadAttachmentByPath(params: AttachmentUploadFileParams): Promise<WebApiResp<AttachmentUploadResult>> {
        const fileBuffer = await readFile(params.filePath);
        const {filePath, FileName, ...rest} = params;
        const uploadParams: AttachmentUploadParams = {
            ...rest,
            FileName: FileName ?? basename(filePath),
            IsLast: true,
            SendByte: fileBuffer.toString('base64')
        };

        return this.uploadAttachment(uploadParams);
    }

    /**
     * 切换组织上下文接口
     * @param params 组织切换参数
     * @returns 切换结果
     */
    public async switchOrg(params: SwitchOrgParams): Promise<WebApiResp<OperatorResult>> {
        const serviceName = "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.SwitchOrg";
        const parameters = [
            params
        ];

        const result = await this.execute(serviceName, parameters);
        return new WebApiResp<OperatorResult>(result.Result);
    }

    /**
     * 可用预算查询接口
     * @param params 可用预算查询参数
     * @returns 预算平衡结果
     */
    public async queryBudgetBalance(params: BudgetQueryParams): Promise<BudgetBalanceQueryResult> {
        const serviceName = "Kingdee.K3.FIN.BM.App.Core.WebAPI.BudgetWebAPI.GetBudgetBalance, Kingdee.K3.FIN.BM.App.Core";
        const parameters = [
            params
        ];
        return await this.execute(serviceName, parameters);
    }

    /**
     * 构建 LoginBySign 接口的参数
     * @returns 登录参数数组
     */
    public buildLoginBySignParams(): any[] {
        const timestamp = Math.floor(Date.now() / 1000).toString();
        const {acctId, userName, appId, appSec, lcId} = this.config;

        const signArray = [acctId, userName, appId, appSec, timestamp];
        const sign = this.getSha256(signArray);
        // 参数依次为账套ID、用户名、应用ID、时间戳、签名信息、语言ID
        return [acctId, userName, appId, timestamp, sign, lcId || 2052];
    }

    /**
     * 获取 LoginBySign 接口的完整 URL
     * @returns 接口 URL
     */
    public getLoginBySignUrl(): string {
        return this.getServiceUrl("Kingdee.BOS.WebApi.ServicesStub.AuthService.LoginBySign");
    }

    /**
     * 从完整的 URL 中提取路径部分。
     *
     * 例如：输入 "https://example.com/api/v1/resource"，输出 "/api/v1/resource"。
     * 如果 URL 不包含路径（例如 "https://example.com"），则返回原 URL。
     *
     * @param url 完整的 URL 字符串
     * @returns 提取出的路径部分，如果提取失败则返回原 URL
     */
    protected getUrlPath(url: string): string {
        if (url.startsWith("http")) {
            // 从第 10 个字符开始查找 '/'，跳过协议头 'http://' 或 'https://'
            const index = url.indexOf("/", 10);
            return index > -1 ? url.substring(index) : url;
        } else {
            return url;
        }
    }


    /**
     * 安全地将对象转换为JSON字符串
     *
     * @param obj 需要序列化的对象
     * @return 序列化后的JSON字符串
     */
    private safeStringify(obj: any): string {
        try {
            return JSON.stringify(obj);
        } catch (e) {
            const message = e instanceof Error ? e.message : String(e);
            throw new Error(`参数序列化失败: ${message}`);
        }
    }

    /**
     * 检查当前会话是否仍然有效。
     * 通过发送一个心跳请求来验证会话的有效性。如果请求成功且返回的状态码不是1，则认为会话仍然有效。
     * 如果请求失败或返回的状态码是1，则认为会话无效。
     * @returns {Promise<boolean>} 一个布尔值，表示会话是否仍然有效。
     */
    private async isSessionStillValid(): Promise<boolean> {
        try {
            const heartbeat = {
                FormId: 'BD_Currency',
                FieldKeys: 'FCODE',
                FilterString: " FNUMBER='PRE001' ",
                TopRowCount: 0,
                StartRow: 0,
                Limit: 0
            };
            const resp = await this.executeRaw(
                "Kingdee.BOS.WebApi.ServicesStub.DynamicFormService.ExecuteBillQuery",
                [heartbeat]
            );
            // 情况1：正常业务返回 [["CNY"]] 或类似二维数组，认为 session 有效
            if (Array.isArray(resp) && Array.isArray(resp[0]) && typeof resp[0][0] === 'string') {
                return true;
            }
            // 情况2：尝试解析 MsgCode
            const raw = resp?.[0]?.[0]?.Result?.ResponseStatus?.MsgCode;
            // 只有当明确等于 1（字符串或数字）时才认为失效
            if (raw === 1 || raw === '1') {
                return false;
            }
            // 其他情况（没 MsgCode / 结构变化 / MsgCode 非 1） → 认为有效
            return true;
        } catch (e) {
            if (e instanceof K3CloudHttpError && e.type === 'network') {
                throw new Error('Session 校验网络异常', {cause: e});
            }
            throw new Error('Session 校验返回结构异常', {cause: e});
        }
    }

    /**
     * 执行一次登录操作，确保登录过程只被触发一次。
     * 如果登录操作已经在进行中，则直接返回该操作的 Promise。
     * 登录成功后，会检查登录结果类型和会话 ID，若不符合预期则抛出错误。
     * @returns {Promise<void>} 登录操作的 Promise，登录成功时不返回任何值，失败时抛出错误。
     */
    private async loginOnce(): Promise<void> {
        if (!this.loginPromise) {
            this.loginPromise = (async () => {
                try {
                    const result = await this.loginBySign();
                    if (result.LoginResultType !== 1 || !result.KDSVCSessionId) {
                        throw new Error('自动登录失败: ' + JSON.stringify(result));
                    }
                    this.sessionId = result.KDSVCSessionId;
                    return result;
                } catch (e) {
                    this.sessionId = null;
                    throw e;
                }
            })().finally(() => {
                this.loginPromise = null;
            });
        }
        await this.loginPromise;
    }

    /**
     * 判断是否应该检查会话状态。
     * 该方法通过比较当前时间和上次检查会话的时间来决定是否需要再次检查会话状态。
     * 如果当前时间与上次检查时间的差值小于设定的间隔时间（30秒），则返回false，表示不需要检查。
     * 否则，更新上次检查时间为当前时间，并返回true，表示需要检查。
     * @return {boolean} 是否应该检查会话状态
     */
    private shouldCheckSession(): boolean {
        const interval = this.config.sessionCheckIntervalMs ?? 30_000;
        const now = Date.now();
        if (now - this.lastSessionCheckAt < interval) {
            return false;
        }
        this.lastSessionCheckAt = now;
        return true;
    }

    /**
     * 确保用户已登录。如果当前没有有效的会话，则尝试重新登录。
     * 如果会话无效或检查会话时发生错误，也会强制重新登录。
     * @return {Promise<void>} 无返回值，仅确保用户已登录。
     */
    private async ensureLogin(): Promise<void> {
        if (!this.sessionId) {
            console.debug('[K3Cloud] no session, login');
            await this.loginOnce();
            return;
        }
        //不是每次都打心跳
        if (!this.shouldCheckSession()) {
            return;
        }
        let valid: boolean;
        try {
            valid = await this.isSessionStillValid();
        } catch (e) {
            console.warn('[K3Cloud] session check error, force relogin', e);
            valid = false;
        }
        if (!valid) {
            console.debug('[K3Cloud] session invalid, relogin');
            this.sessionId = null;
            await this.loginOnce();
        }
    }

    /**
     * 执行原始服务调用。
     *
     * 此方法通过 HTTP POST 请求向指定的服务发送参数，并返回服务的响应数据。
     * 它会根据当前的 sessionId 设置请求头，以确保请求的认证和授权。
     *
     * @param {string} serviceName - 要调用的服务名称。
     * @param {any[]} parameters - 要传递给服务的参数数组。
     * @return {Promise<any>} - 服务返回的响应数据。
     */
    private async executeRaw(serviceName: string, parameters: any[]): Promise<any> {
        const url = this.getServiceUrl(serviceName);
        const headers: Record<string, string> = {};
        if (this.sessionId) {
            headers['kdservice-sessionid'] = this.sessionId;
        }
        return postJson({
            url,
            data: {parameters},
            timeout: this.config.axiosTimeout ?? 60_000,
            headers,
            onAuthError: () => {
                this.sessionId = null;
            }
        });
    }

    /**
     * 获取服务接口的完整 URL
     * @param serviceName 服务名称
     * @returns 完整 URL
     */
    private getServiceUrl(serviceName: string): string {
        let url = this.config.serverUrl || "";
        if (!url.endsWith("/")) {
            url += "/";
        }
        return url + serviceName + ".common.kdsvc";
    }

    /**
     * 生成 SHA256 签名
     * @param params 待签名的参数数组
     * @returns 签名字符串
     */
    private getSha256(params: string[]): string {
        // 将数组排序
        params.sort();
        const hash = crypto.createHash('sha256');
        for (const param of params) {
            hash.update(param, 'utf8');
        }
        return hash.digest('hex');
    }
}
