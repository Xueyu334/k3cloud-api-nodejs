export interface BillQueryParams {
    /**
     * 业务对象表单Id（必录）
     */
    FormId: string;

    /**
     * 需查询的字段key集合，字符串类型，格式："key1,key2,..."（必录）
     * 注：查询单据体内码,需加单据体Key和下划线,如：FEntryKey_FEntryId
     */
    FieldKeys: string;

    /**
     * 过滤条件，数组类型
     * 如：[{"Left":"(","FieldName":"Field1","Compare":"67","Value":"111","Right":")","Logic":"0"},{"Left":"(","FieldName":"Field2","Compare":"67","Value":"222","Right":")","Logic":"0"}]
     */
    FilterString?: string;

    /**
     * 排序字段，字符串类型（非必录）
     */
    OrderString?: string;

    /**
     * 返回总行数，整型（非必录）
     */
    TopRowCount?: number;

    /**
     * 开始行索引，整型（非必录）
     */
    StartRow?: number;

    /**
     * 最大行数，整型，不能超过10000（非必录）
     */
    Limit?: number;

    /**
     * 表单所在的子系统内码，字符串类型（非必录）
     */
    SubSystemId?: string;
}

/**
 * 单据查看参数
 */
export interface BillViewParams {
    /**
     * 创建者组织内码（非必录）
     */
    CreateOrgId?: string | number;

    /**
     * 单据编码，字符串类型（使用编码时必录）
     */
    Number?: string;

    /**
     * 表单内码（使用内码时必录）
     */
    Id?: string | number;

    /**
     * 单据体是否按序号排序，默认false
     */
    IsSortBySeq?: boolean;
}

/**
 * 单据删除参数
 */
export interface BillDeleteParams {
    /**
     * 创建者组织内码（非必录）
     */
    CreateOrgId?: string | number;

    /**
     * 单据编码集合，数组类型，格式：[No1,No2,...]（使用编码时必录）
     */
    Numbers?: string[];

    /**
     * 单据内码集合，字符串类型，格式："Id1,Id2,..."（使用内码时必录）
     */
    Ids?: string;

    /**
     * 是否启用网控，布尔类型，默认false（非必录）
     */
    NetworkCtrl?: boolean;
}

/**
 * 单据提交参数
 */
export interface BillSubmitParams {
    /**
     * 创建者组织内码（非必录）
     */
    CreateOrgId?: string | number;

    /**
     * 单据编码集合，数组类型，格式：[No1,No2,...]（使用编码时必录）
     */
    Numbers?: string[];

    /**
     * 单据内码集合，字符串类型，格式："Id1,Id2,..."（使用内码时必录）
     */
    Ids?: string;

    /**
     * 工作流发起员工岗位内码，整型（非必录）
     * 注（员工身兼多岗时不传参默认取第一个岗位）
     */
    SelectedPostId?: number;

    /**
     * 使用者组织内码（非必录）
     */
    UseOrgId?: string | number;

    /**
     * 是否启用网控，布尔类型，默认false（非必录）
     */
    NetworkCtrl?: boolean;

    /**
     * 是否允许忽略交互，布尔类型，默认true（非必录）
     */
    IgnoreInterationFlag?: boolean;
}

/**
 * 单据审核参数
 */
export interface BillAuditParams {
    /**
     * 创建者组织内码（非必录）
     */
    CreateOrgId?: string | number;

    /**
     * 单据编码集合，数组类型，格式：[No1,No2,...]（使用编码时必录）
     */
    Numbers?: string[];

    /**
     * 单据内码集合，字符串类型，格式："Id1,Id2,..."（使用内码时必录）
     */
    Ids?: string;

    /**
     * 交互标志集合，字符串类型，分号分隔，格式："flag1;flag2;..."（非必录）
     * 例如（允许负库存标识：STK_InvCheckResult）
     */
    InterationFlags?: string;

    /**
     * 使用者组织内码（非必录）
     */
    UseOrgId?: string | number;

    /**
     * 是否启用网控，布尔类型，默认false（非必录）
     */
    NetworkCtrl?: boolean;

    /**
     * 是否检验单据关联运行中的工作流实例，布尔类型，默认true（非必录）
     */
    IsVerifyProcInst?: boolean;

    /**
     * 是否允许忽略交互，布尔类型，默认true（非必录）
     */
    IgnoreInterationFlag?: boolean;

    /**
     * 是否应用单据参数设置分批处理，默认false
     */
    UseBatControlTimes?: boolean;
}

/**
 * 反审核参数
 */
export interface BillUnAuditParams {
    /**
     * 创建者组织内码（非必录）
     */
    CreateOrgId?: string | number;

    /**
     * 单据编码集合，数组类型，格式：[No1,No2,...]（使用编码时必录）
     */
    Numbers?: string[];

    /**
     * 单据内码集合，字符串类型，格式："Id1,Id2,..."（使用内码时必录）
     */
    Ids?: string;

    /**
     * 交互标志集合，字符串类型，分号分隔，格式："flag1;flag2;..."（非必录）
     * 例如（允许负库存标识：STK_InvCheckResult）
     */
    InterationFlags?: string;

    /**
     * 是否允许忽略交互，布尔类型，默认true（非必录）
     */
    IgnoreInterationFlag?: boolean;

    /**
     * 使用者组织内码（非必录）
     */
    UseOrgId?: string | number;

    /**
     * 是否启用网控，布尔类型，默认false（非必录）
     */
    NetworkCtrl?: boolean;

    /**
     * 是否检验单据关联运行中的工作流实例，布尔类型，默认true（非必录）
     */
    IsVerifyProcInst?: boolean;
}

/**
 * 单据下推参数
 */
export interface PushRequest {
    /**
     * 单据内码集合，字符串类型，格式："Id1,Id2,..."（使用内码时必录）
     */
    Ids?: string;

    /**
     * 单据编码集合，数组类型，格式：[No1,No2,...]（使用编码时必录）
     */
    Numbers?: string[];

    /**
     * 分录内码集合，逗号分隔（分录下推时必录）
     * 注（按分录下推时，单据内码和编码不需要填，否则按整单下推）
     */
    EntryIds?: string;

    /**
     * 转换规则内码，字符串类型（未启用默认转换规则时，则必录）
     */
    RuleId?: string;

    /**
     * 目标单据类型内码，字符串类型（非必录）
     */
    TargetBillTypeId?: string;

    /**
     * 目标组织内码，整型（非必录）
     */
    TargetOrgId?: string | number;

    /**
     * 目标单据 FormId，字符串类型（启用默认转换规则时，则必录）
     */
    TargetFormId?: string;

    /**
     * 是否启用默认转换规则，布尔类型，默认 false（非必录）
     */
    IsEnableDefaultRule?: boolean;

    /**
     * 保存失败时是否暂存，布尔类型，默认 false（非必录）
     * 注（暂存的单据是没有编码的）
     */
    IsDraftWhenSaveFail?: boolean;

    /**
     * 自定义参数，字典类型，格式："{key1:value1,key2:value2,...}"（非必录）
     * 注（传到转换插件的操作选项中，平台不会解析里面的值）
     */
    CustomParams?: Record<string, any>;
}

/**
 * 批量保存参数
 */
export interface BillBatchSaveParams {
    /**
     * 是否用编码搜索基础资料，布尔类型，默认true（非必录）
     */
    NumberSearch?: boolean;

    /**
     * 是否验证数据合法性标志，布尔类型，默认true（非必录）
     * 注（设为false时不对数据合法性进行校验）
     */
    ValidateFlag?: boolean;

    /**
     * 是否删除已存在的分录，布尔类型，默认true（非必录）
     */
    IsDeleteEntry?: boolean;

    /**
     * 是否批量填充分录，默认true（非必录）
     */
    IsEntryBatchFill?: boolean;

    /**
     * 需要更新的字段，数组类型，格式：[key1,key2,...] （非必录）
     * 注（更新字段时Model数据包中必须设置内码，若更新单据体字段还需设置分录内码）
     */
    NeedUpDateFields?: string[];

    /**
     * 需返回结果的字段集合，数组类型，格式：[key,entitykey.key,...]（非必录）
     * 注（返回单据体字段格式：entitykey.key）
     */
    NeedReturnFields?: string[];

    /**
     * 表单所在的子系统内码，字符串类型（非必录）
     */
    SubSystemId?: string;

    /**
     * 交互标志集合，字符串类型，分号分隔，格式："flag1;flag2;..."（非必录）
     * 例如（允许负库存标识：STK_InvCheckResult）
     */
    InterationFlags?: string;

    /**
     * 表单数据包，JSON类型（必录）
     * 注意：这里是数组类型，支持批量
     */
    Model: any[];

    /**
     * 服务端开启的线程数，整型（非必录）
     * 注（数据包数应大于此值，否则无效）
     */
    BatchCount?: number;

    /**
     * 是否验证所有的基础资料有效性，布尔类，默认false（非必录）
     */
    IsVerifyBaseDataField?: boolean;

    /**
     * 是否自动调整JSON字段顺序，布尔类型，默认false（非必录）
     */
    IsAutoAdjustField?: boolean;

    /**
     * 是否允许忽略交互，布尔类型，默认true（非必录）
     */
    IgnoreInterationFlag?: boolean;

    /**
     * 是否控制精度，为true时对金额、单价和数量字段进行精度验证，默认false（非必录）
     */
    IsControlPrecision?: boolean;

    /**
     * 校验Json数据包是否重复传入，一旦重复传入，接口调用失败，默认false（非必录）
     */
    ValidateRepeatJson?: boolean;
}

/**
 * 单个保存参数
 */
export interface BillSaveParams {
    /**
     * 需要更新的字段，数组类型，格式：[key1,key2,...] （非必录）
     * 注（更新字段时Model数据包中必须设置内码，若更新单据体字段还需设置分录内码）
     */
    NeedUpDateFields?: string[];

    /**
     * 需返回结果的字段集合，数组类型，格式：[key,entitykey.key,...]（非必录）
     * 注（返回单据体字段格式：entitykey.key）
     */
    NeedReturnFields?: string[];

    /**
     * 是否删除已存在的分录，布尔类型，默认true（非必录）
     */
    IsDeleteEntry?: boolean;

    /**
     * 表单所在的子系统内码，字符串类型（非必录）
     */
    SubSystemId?: string;

    /**
     * 是否验证所有的基础资料有效性，布尔类，默认false（非必录）
     */
    IsVerifyBaseDataField?: boolean;

    /**
     * 是否批量填充分录，默认true（非必录）
     */
    IsEntryBatchFill?: boolean;

    /**
     * 是否验证数据合法性标志，布尔类型，默认true（非必录）
     * 注（设为false时不对数据合法性进行校验）
     */
    ValidateFlag?: boolean;

    /**
     * 是否用编码搜索基础资料，布尔类型，默认true（非必录）
     */
    NumberSearch?: boolean;

    /**
     * 是否自动调整JSON字段顺序，布尔类型，默认false（非必录）
     */
    IsAutoAdjustField?: boolean;

    /**
     * 交互标志集合，字符串类型，分号分隔，格式："flag1;flag2;..."（非必录）
     * 例如（允许负库存标识：STK_InvCheckResult）
     */
    InterationFlags?: string;

    /**
     * 是否允许忽略交互，布尔类型，默认true（非必录）
     */
    IgnoreInterationFlag?: boolean;

    /**
     * 是否控制精度，为true时对金额、单价和数量字段进行精度验证，默认false（非必录）
     */
    IsControlPrecision?: boolean;

    /**
     * 校验Json数据包是否重复传入，一旦重复传入，接口调用失败，默认false（非必录）
     */
    ValidateRepeatJson?: boolean;

    /**
     * 表单数据包，JSON类型（必录）
     * 注意：这里是单个对象
     */
    Model: any;
}

/**
 * 物料分组保存数据
 */
export interface GroupSaveData {
    /**
     * 分组字段Key，字符串类型（必录）
     * 注（不填时取默认，无默认，取第一个分组）
     */
    GroupFieldKey?: string;

    /**
     * 分组内码，修改分组数据时必录，整形
     */
    GroupPkId?: number;

    /**
     * 父分组内码，整型（非必录）
     */
    FParentId?: number;

    /**
     * 分组编码，字符串类型（必录） 注（必须唯一）
     */
    FNumber: string;

    /**
     * 分组名，字符串类型（必录）
     */
    FName: string;

    /**
     * 分组描述，字符串类型（非必录）
     */
    FDescription?: string;
}

/**
 * 物料分组删除数据
 */
export interface GroupDeleteData {
    /**
     * 业务对象表单Id（必录）
     */
    FormId: string;

    /**
     * 分组字段Key，字符串类型（必录）
     */
    GroupFieldKey: string;

    /**
     * 分组内码，字符串类型，格式："Id1,Id2,..."(使用分组内码时必录，分组内码和单据内码同时录时，分组内码优先)
     */
    GroupPkIds: string;
}

/**
 * 附件上传参数（整文件上传）。
 */
export interface AttachmentUploadParams {
    /**
     * 文件名（必录）。
     */
    FileName: string;

    /**
     * 表单 Id（必录）。
     */
    FormId: string;

    /**
     * 是否最后一次上传。整文件上传时固定为 true。
     */
    IsLast?: boolean;

    /**
     * 单据内码（必录）。
     */
    InterId: string;

    /**
     * 单据体标识。上传单据体附件时填写。
     */
    Entrykey?: string;

    /**
     * 分录内码。单据头附件可不传或传 -1。
     */
    EntryinterId?: string;

    /**
     * 单据编号（必录）。
     */
    BillNo: string;

    /**
     * 附件别名。
     */
    AliasFileName?: string;

    /**
     * 分片上传时的文件 Id。整文件上传通常不需要。
     */
    FileId?: string;

    /**
     * Base64 编码后的文件字节流（必录）。
     */
    SendByte: string;
}

/**
 * 从本地文件路径上传附件的参数。
 */
export interface AttachmentUploadFileParams extends Omit<AttachmentUploadParams, 'FileName' | 'SendByte' | 'IsLast'> {
    /**
     * 本地文件完整路径。
     */
    filePath: string;

    /**
     * 自定义上传文件名。不传时默认取文件路径中的文件名。
     */
    FileName?: string;
}

/**
 * 切换组织上下文参数
 */
export interface SwitchOrgParams {
    /**
     * 组织编码
     */
    OrgNumber: string;
}

export interface K3CloudConfig {
    /**
     * 服务Url地址
     */
    serverUrl?: string;

    /**
     * axios 请求超时时间（毫秒），默认 60000（60秒）
     */
    axiosTimeout?: number;

    /**
     * 第三方系统登录授权的账套ID
     */
    acctId: string;

    /**
     * 第三方系统登录授权的用户
     */
    userName: string;

    /**
     * 第三方系统登录授权的应用ID
     */
    appId: string;

    /**
     * 第三方系统登录授权的应用密钥
     */
    appSec: string;

    /**
     * 账套语系，默认2052(中文简体)
     */
    lcId?: number;

    /**
     * 组织编码，启用多组织时配置对应的组织编码才有效
     */
    orgNum?: string;

    /**
     * 检查会话状态的时间间隔（以毫秒为单位）。此值决定了系统多久检查一次会话的有效性或状态。
     * 例如，如果设置为 30000，系统将每 30 秒检查一次会话状态。
     */
    sessionCheckIntervalMs?: number;
}

/**
 * 可用预算查询参数
 */
export interface BudgetQueryParams {
    /**
     * 单据编号
     */
    BillNo?: string;
    /**
     * 控制单据标识
     */
    FormID: string;
    /**
     * 预算可用余额查询选项
     */
    QueryOption: {
        /**
         * 包含已提交未审核的单据
         */
        ContianSubmitBill?: boolean;
        /**
         * 包含已保存的实际执行单据
         */
        ContianSaveReport?: boolean;
        /**
         * 仅显示有效的预算控制规则
         */
        OnlyShowEffectCtrlRule?: boolean;
    };
}
