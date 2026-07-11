/**
 * 网络端点集中配置
 *
 * ============ 上线前必改（真机 / 正式环境阻塞项）============
 * 1. 微信小游戏真机不允许使用 localhost / IP，也不允许 ws:// http://。
 *    上线需改为 HTTPS/WSS 合法域名，例如：
 *      HTTP_BASE_URL = 'https://your-domain.com'
 *      SOCKET_URL    = 'wss://your-domain.com'
 * 2. 需在「微信公众平台 -> 开发 -> 开发管理 -> 服务器域名」
 *    配置 request 合法域名与 socket 合法域名。
 * 3. 开发者工具需勾选「不校验合法域名...」才能用下面的本地地址调试。
 * ==========================================================
 */

// 本地开发默认指向本机后端（server 默认监听 3000）
const DEV_HOST = 'localhost:3000';

// HTTP 接口基础地址（供 js/api/client.js 使用）
export const HTTP_BASE_URL = `http://${DEV_HOST}`;

// WebSocket 地址（供 js/network/socketClient.js 使用）
export const SOCKET_URL = `ws://${DEV_HOST}`;
