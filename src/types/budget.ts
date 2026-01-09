/**
 * 预算可用余额查询结果
 */
export interface BudgetBalanceQueryResult {
    /** 请求状态（成功-0, 错误-1） */
    status: number;
    /** 请求状态为1时的错误信息 */
    message: string;
    /** 预算可用余额查询结果集合 */
    Model?: BudgetBalanceModel;
}

/**
 * 预算可用余额查询结果模型
 */
export interface BudgetBalanceModel {
    /** 控制规则关系树 */
    FCtrlRuleTreeView: FCtrlRuleTreeView;
    /** 控制规则对应控制维度字段名称 */
    FCtrlDimension: FCtrlDimension[];
}

/**
 * 控制规则关系树
 */
export interface FCtrlRuleTreeView {
    /** 控制规则关系树叶子结点 */
    FCtrlRuleTreeNode: FCtrlRuleTreeNode[];
    /** 单据头 */
    FBillHead: FBillHead[];
    /** 单据体 */
    FEntity: FEntity[];
    /** 当前控制规则关系树叶子结点受控预算组织范围 */
    FBudgetOrgIds: string[];
}

/**
 * 控制规则关系树叶子结点
 */
export interface FCtrlRuleTreeNode {
    /** 当前结点是否受控 */
    FIsNeedCtrl: boolean;
    /** 预算方案 */
    FSCHEME: string;
    /** 预算控制规则 */
    FRULE: string;
    /** 当前结点层级 */
    FLEVEL: number;
    /** 预算组织单元ID */
    FUNITORGID: string;
    /** 是否组织汇总 */
    FISSUMORG: boolean;
    /** 当前结点不受控时的错误信息 */
    FMessage: string;
}

/**
 * 单据头
 */
export interface FBillHead {
    /** 单据编号 */
    FBillNo: string;
    /** 控制信息 */
    FErrorMsg: string;
    /** 本位币 */
    FBWBCurrencyID: string;
    /** 预算年期 */
    FYearPeriod: string;
    /** 周期类型 */
    FPeriod: string;
    /** 控制币别 */
    FCURRENCYID: string;
}

/**
 * 单据体
 */
export interface FEntity {
    /** 分录显示类别（DETAIL：明细 SUBTOTAL：小计 TOTAL 合计） */
    FLEVEL: 'DETAIL' | 'SUBTOTAL' | 'TOTAL' | string;
    /** 预算组织 */
    FBudgetOrgId: string;
    /** 预算组织名称 */
    FBudgetOrgName: string;
    /** 组织类型 */
    FOrgType: string;
    /** 项目数据类型Id */
    FDataTypeId: string;
    /** 预算业务类型 */
    FBusinessTypeID: string;
    /** 维度1名称 */
    FDimensionId1: string;
    /** 维度1内码 */
    FFilterKey1: string;
    /** 预算数 */
    FBudgetValue: number;
    /** 实际执行数 */
    FRealusedvalue: number;
    /** 可用预算 */
    FUsableValue: number;
    /** 当前单据数 */
    FCurrentValue: number;
    /** 剩余可用预算 */
    FBalanceValue: number;
    /** 预算方案内码 */
    FSchemeId: string;
    /** 预算控制规则内码 */
    FRuleId: string;
    /** 开始年期 */
    FStartYearPeriod: string;
    /** 结束年期 */
    FEndYearPeriod: string;
    /** 年度 */
    FYearEntry: string;
    /** 期间 */
    FPeriodEntry: string;
    /** 是否组织汇总 */
    FIsOrgSumCtrl: boolean;
    /** 往期未执行数 */
    FLastCumValue: number;
    /** 项目数据类型名称 */
    FDataTypeName: string;
}

/**
 * 控制规则对应控制维度字段名称
 */
export interface FCtrlDimension {
    /** 预算控制规则 */
    FRULE: string;
    /** 预算控制规则对应控制维度类别 */
    FDimensionId1: string;
    /** 预算控制规则对应控制维度类别 */
    FDimensionId2: string;
    /** 预算控制规则对应控制维度类别 */
    FDimensionId3: string;
    /** 预算控制规则对应控制维度类别 */
    FDimensionId4: string;
    /** 预算控制规则对应控制维度类别 */
    FDimensionId5: string;
    /** 预算控制规则对应控制维度类别 */
    FDimensionId6: string;
    /** 预算控制规则对应控制维度类别 */
    FDimensionId7: string;
    /** 预算控制规则对应控制维度类别 */
    FDimensionId8: string;
}
