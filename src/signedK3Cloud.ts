import * as crypto from 'crypto';
import { K3CloudClient } from './k3cloud';
import { postJson } from './utils/axios-util';

const AUTH_VERSION = '2.0';
const SIGN_HEADERS = 'X-Api-TimeStamp,X-Api-Nonce';
const API_SECRET_XOR_KEY = '0054f397c6234378b09ca7d3e5debce7';

/**
 * 使用逐请求签名认证调用金蝶 K3Cloud Web API 的客户端。
 *
 * 业务接口及参数处理全部继承自 {@link K3CloudClient}。与会话客户端不同，
 * 本客户端不会在业务请求前执行 LoginBySign 或维护 SessionId，而是为每次请求
 * 动态生成金蝶请求头认证信息。
 */
export class SignedK3CloudClient extends K3CloudClient {
    /**
     * 调用业务接口（通用方法）。
     *
     * @param serviceName 服务名称
     * @param parameters 参数数组
     * @returns 接口返回结果
     */
    public override async execute(serviceName: string, parameters: any[]): Promise<any> {
        const url = this.buildServiceUrl(serviceName);

        return postJson({
            url,
            data: { parameters },
            timeout: this.getConfig().axiosTimeout ?? 60_000,
            headers: this.buildAuthHeaders(url),
        });
    }

    /**
     * 按照金蝶 Java SDK 8.2.0 的规则生成当前请求的认证头。
     *
     * @param requestUrl 完整请求地址
     * @returns 认证请求头
     */
    protected buildAuthHeaders(requestUrl: string): Record<string, string> {
        const { acctId, userName, appId, appSec, lcId, orgNum } = this.getConfig();
        const appIdParts = appId.split('_');
        const clientId = appIdParts[0] ?? '';
        const encodedApiSecret = appIdParts[1];
        const apiSecret = encodedApiSecret ? this.decodeApiSecret(encodedApiSecret) : '';
        const timestamp = Date.now().toString();
        const nonce = timestamp;

        const encodedPath = this.urlEncode(this.getUrlPath(requestUrl));
        const canonicalRequest = `POST\n${encodedPath}\n\nx-api-nonce:${nonce}\nx-api-timestamp:${timestamp}\n`;
        const appData = `${acctId},${userName},${lcId},${orgNum ?? null}`;

        return {
            'X-Api-ClientID': clientId,
            'X-Api-Auth-Version': AUTH_VERSION,
            'x-api-timestamp': timestamp,
            'x-api-nonce': nonce,
            'x-api-signheaders': SIGN_HEADERS,
            'X-Api-Signature': apiSecret ? this.hashMac(canonicalRequest, apiSecret) : '',
            'X-Kd-Appkey': appId,
            'X-Kd-Appdata': Buffer.from(appData, 'utf8').toString('base64'),
            'X-Kd-Signature': this.hashMac(appId + appData, appSec),
        };
    }

    /**
     * 解码应用 ID 中携带的 API 签名密钥。
     */
    private decodeApiSecret(encodedSecret: string): string {
        const secret = Buffer.from(encodedSecret, 'base64');
        const xorKey = Buffer.from(API_SECRET_XOR_KEY, 'utf8');

        for (let index = 0; index < secret.length; index++) {
            const secretByte = secret[index];
            const keyByte = xorKey[index];
            if (secretByte === undefined || keyByte === undefined) {
                throw new Error('应用ID(AppId)中的 API 签名密钥格式无效');
            }
            secret[index] = secretByte ^ keyByte;
        }

        return secret.toString('base64');
    }

    /**
     * 使用 HmacSHA256 生成摘要，并按金蝶 SDK 的格式返回 Base64 编码的小写十六进制文本。
     */
    private hashMac(content: string, secret: string): string {
        const hexDigest = crypto.createHmac('sha256', secret).update(content, 'utf8').digest('hex');
        return Buffer.from(hexDigest, 'utf8').toString('base64');
    }

    /**
     * 采用与 Java URLEncoder 一致的 UTF-8 application/x-www-form-urlencoded 编码规则。
     */
    private urlEncode(value: string): string {
        return encodeURIComponent(value)
            .replace(/[!'()~]/g, (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`)
            .replace(/%20/g, '+');
    }

    /**
     * 获取服务接口的完整 URL。
     */
    private buildServiceUrl(serviceName: string): string {
        let url = this.getConfig().serverUrl || '';
        if (!url.endsWith('/')) {
            url += '/';
        }
        return url + serviceName + '.common.kdsvc';
    }
}
