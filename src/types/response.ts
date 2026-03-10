/**
 * 登录接口返回结果结构
 */
export interface LoginResult {
    Message: string | null;
    MessageCode: string | null;
    LoginResultType: number;
    Context: K3CloudContext;
    KDSVCSessionId: string | null;
    FormId: string | null;
    RedirectFormParam: any;
    FormInputObject: any;
    ErrorStackTrace: any;
    Lcid: number;
    AccessToken: string | null;
    CustomParam: CustomParam;
    KdAccessResult: any;
    IsSuccessByAPI: boolean;
}

/**
 * 登录返回的自定义参数
 */
export interface CustomParam {
    FChkGUIOldMainConsle: boolean;
    FChkEnabledSeqReq: boolean;
    FIsDisabledGridRowCopy: boolean;
    FIsDisabledCellSection: boolean;
    FFieldDisabledShowBorder: boolean;
    FListQuickFilterBackOld: boolean;
    FImgFileCompress: boolean;
    FSystemTipsRule: string;
    FUnAllowTableColumnAutoHidden: boolean;
    FChkToolBarFontLargeMode: boolean;
    GlobalWatermarkConfigStr: string;

    [key: string]: any; // 允许未来可能的扩展字段
}

/**
 * 登录上下文信息
 */
export interface K3CloudContext {
    UserLocale: string;
    LogLocale: string;
    DBid: string;
    DatabaseType: number;
    SessionId: string;
    UserId: number;
    UserName: string;
    CustomName: string;
    DisplayVersion: string;
    DataCenterName: string;
    UserToken: string;
    CurrentOrganizationInfo: {
        ID: number;
        AcctOrgType: string;
        Name: string;
        FunctionIds: number[];
    };

    [key: string]: any; // 允许其他未显式定义的字段
}

/**
 * 错误列表
 */
export interface Errors {
    /** 字段名称 */
    FieldName?: string;
    /** 消息内容 */
    Message?: string;
    /** 原始数据行号 */
    DIndex?: number;
}

/**
 * 成功列表
 */
export interface SuccessEntitys {
    /** 内码 */
    Id: any;
    /** 编码 */
    Number: string;
    /** 原始数据行号 */
    DIndex: number;
}

/**
 * 提示信息
 */
export interface SuccessMessages {
    /** 原始数据行号 */
    DIndex: number;
    /** 字段名称 */
    FieldName: string;
    /** 消息内容 */
    Message: string;
}

/**
 * 响应状态结构
 */
export interface ResponseStatus {
    /** 错误代码，不成功则为500 */
    ErrorCode: string;
    /** 操作是否成功 */
    IsSuccess: boolean | string;
    /** 错误列表 */
    Errors?: Errors[];
    /** 成功列表 */
    SuccessEntitys?: SuccessEntitys[];
    /** 提示信息 */
    SuccessMessages?: SuccessMessages[];
    /**
     * 错误代码：
     * 0：默认
     * 1：上下文丢失
     * 2：没有权限
     * 3：操作标识为空
     * 4：异常
     * 5：单据标识为空
     * 6：数据库操作失败
     * 7：许可错误
     * 8：参数错误
     * 9：指定字段/值不存在
     * 10：未找到对应数据
     * 11：验证失败
     * 12：不可操作
     * 13：网控冲突
     * 14：调用限制
     * 15：禁止管理员登录
     */
    MsgCode?: number | string;
}

/**
 * 下推转换响应状态结构
 */
export interface ConvertResponseStatus extends ResponseStatus {
}

/**
 * 结果基类
 */
export interface K3CloudResult {
    ResponseStatus: ResponseStatus;
}

/**
 * 操作结果 (Delete/Submit 等)
 */
export interface OperatorResult extends K3CloudResult {
    // 继承自 Result，目前没有额外字段，但保留接口以匹配 Java 结构
}

/**
 * 下推转换结果
 */
export interface ConvertResult extends K3CloudResult {
    /**
     * 下推转换过程状态。仅保留原始返回，最终成功与否统一以 ResponseStatus.IsSuccess 为准。
     */
    ConvertResponseStatus: ConvertResponseStatus;

    /**
     * 最终保存结果。ResponseStatus 失败则必然失败，成功则必然成功。
     */
    ResponseStatus: ResponseStatus;
}

/**
 * 查看结果
 */
export interface ViewResult<T = any> extends K3CloudResult {
    Result: T;
}

/**
 * 批量保存结果
 */
export interface BatchSaveResult extends K3CloudResult {
    /**
     * 返回的数据
     */
    NeedReturnData?: Array<{ [key: string]: any }>;
}

/**
 * 保存结果
 */
export interface SaveResult extends BatchSaveResult {
    /**
     * 内码
     */
    Id?: string;

    /**
     * 编码
     */
    Number?: string;
}

/**
 * 物料分组保存结果
 */
export interface GroupSaveResult extends K3CloudResult {
    /**
     * 分组内码
     */
    Id?: string;
}

/**
 * 附件上传结果
 */
export interface AttachmentUploadResult extends K3CloudResult {
    /**
     * 上传成功后返回的文件 Id。
     */
    FileId?: string;

    /**
     * 接口返回的补充消息。
     */
    Message?: string;
}

/**
 * WebApi 响应包装类
 */
export class WebApiResp<T extends K3CloudResult> {
    /**
     * 结果 JSON响应参数描述
     */
    Result: T;

    constructor(result: T) {
        this.Result = result;
    }

    /**
     * 判断操作是否成功
     * 包括 ConvertResult 在内，统一以最终 ResponseStatus.IsSuccess 为准。
     * @returns true 成功 false 失败
     */
    public isSuccessfully(): boolean {
        if (!this.Result || !this.Result.ResponseStatus) {
            return false;
        }
        const success = this.Result.ResponseStatus.IsSuccess;
        if (typeof success === 'string') {
            return (success as string).toLowerCase() === 'true';
        }
        return success;
    }

    /**
     * 获取错误信息
     * @returns 错误信息字符串 ["err1","err2"]
     */
    public getErrorMessage(): string {
        if (!this.Result || !this.Result.ResponseStatus || !this.Result.ResponseStatus.Errors) {
            return "";
        }
        const errorMessages = this.Result.ResponseStatus.Errors
            .map(e => e.Message)
            .filter(m => m !== undefined && m !== null && m !== "");

        if (errorMessages.length === 0) {
            return "";
        }
        return `[${errorMessages.join(",")}]`;
    }
}
