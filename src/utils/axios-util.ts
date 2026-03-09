import axios from 'axios';

/**
 * HTTP 错误分类。
 * 用于让上层区分网络问题、鉴权问题、服务端异常等不同场景。
 */
export type K3CloudHttpErrorType = 'network' | 'rate_limit' | 'auth' | 'server' | 'request' | 'http';

/**
 * K3Cloud HTTP 请求异常。
 * 在标准 Error 的基础上补充错误分类和 HTTP 状态码，便于上层做精细化处理。
 */
export class K3CloudHttpError extends Error {
    constructor(
        message: string,
        public readonly type: K3CloudHttpErrorType,
        public readonly status?: number,
        options?: ErrorOptions
    ) {
        super(message, options);
        this.name = 'K3CloudHttpError';
    }
}

/**
 * 单次 POST 请求的参数。
 */
export interface AxiosPostJsonOptions {
    /**
     * 请求地址。
     */
    url: string;

    /**
     * 请求体。
     */
    data: unknown;

    /**
     * 请求超时时间（毫秒）。
     */
    timeout: number;

    /**
     * 额外请求头，会与默认 JSON 请求头合并。
     */
    headers?: Record<string, string>;

    /**
     * 当收到 401/403 时触发，用于通知上层清理 session 等状态。
     */
    onAuthError?: (status: number) => void;
}

/**
 * 发送 JSON POST 请求并返回响应体数据。
 *
 * @param options 请求参数
 * @returns 响应体数据
 */
export async function postJson<TResponse>(options: AxiosPostJsonOptions): Promise<TResponse> {
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    try {
        const response = await axios.post<TResponse>(options.url, options.data, {
            headers,
            timeout: options.timeout
        });
        return response.data;
    } catch (error) {
        throw normalizeAxiosError(options.url, error, options.onAuthError);
    }
}

/**
 * 将 axios 异常统一转换为业务可读的错误对象。
 *
 * @param url 当前请求地址
 * @param error 原始异常
 * @param onAuthError 认证失败时的回调
 * @returns 统一后的 Error 对象
 */
function normalizeAxiosError(url: string, error: unknown, onAuthError?: (status: number) => void): Error {
    if (!axios.isAxiosError(error)) {
        return error instanceof Error ? error : new Error(String(error));
    }

    // 无响应通常表示网络层问题，例如超时、DNS 解析失败、连接被拒绝等。
    if (!error.response) {
        if (error.code === 'ECONNABORTED') {
            return new K3CloudHttpError(`[网络错误] 请求超时: ${url}`, 'network', undefined, {cause: error});
        }
        if (error.code === 'ENOTFOUND' || error.code === 'ECONNREFUSED') {
            return new K3CloudHttpError(`[网络错误] 无法连接到服务器: ${url}`, 'network', undefined, {cause: error});
        }
        return new K3CloudHttpError(`[网络错误] ${error.message}`, 'network', undefined, {cause: error});
    }

    const status = error.response.status;
    const responseData = safeSerialize(error.response.data);

    // 按状态码分层归类，便于上层统一处理不同故障场景。
    if (status === 429) {
        return new K3CloudHttpError('[限流错误] 请求过于频繁，请稍后重试', 'rate_limit', status, {cause: error});
    }
    if (status === 401 || status === 403) {
        onAuthError?.(status);
        return new K3CloudHttpError(`[认证错误] HTTP ${status}: 会话已过期或无权限访问`, 'auth', status, {cause: error});
    }
    if (status >= 500) {
        return new K3CloudHttpError(`[服务器错误] HTTP ${status}: ${responseData}`, 'server', status, {cause: error});
    }
    if (status >= 400) {
        return new K3CloudHttpError(`[请求错误] HTTP ${status}: ${responseData}`, 'request', status, {cause: error});
    }
    return new K3CloudHttpError(`[HTTP错误] HTTP ${status}: ${responseData}`, 'http', status, {cause: error});
}

/**
 * 安全序列化响应体，避免错误对象中因为循环引用等问题导致 JSON.stringify 再次抛错。
 *
 * @param data 响应体数据
 * @returns 可安全输出的字符串
 */
function safeSerialize(data: unknown): string {
    try {
        return JSON.stringify(data);
    } catch {
        return '[unserializable response body]';
    }
}
