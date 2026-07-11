import { HTTP_BASE_URL } from '../config/network';

const TOKEN_KEY = 'text_tower_token';

const BASE_URL = HTTP_BASE_URL;

export const getToken = () => {
  try {
    return wx.getStorageSync(TOKEN_KEY) || null;
  } catch (e) {
    return null;
  }
};

export const setToken = (token) => {
  try {
    wx.setStorageSync(TOKEN_KEY, token);
  } catch (e) {
    // ignore
  }
};

export const clearToken = () => {
  try {
    wx.removeStorageSync(TOKEN_KEY);
  } catch (e) {
    // ignore
  }
};

// 登录态判定：token 的读写都集中在本模块，isLogin 也统一在此导出，
// 供 auth.js / leaderboardApi.js / progressApi.js / rankApi.js 共用。
export const isLogin = () => !!getToken();

const request = (method, path, data = {}) => new Promise((resolve, reject) => {
  const token = getToken();
  const header = { 'Content-Type': 'application/json' };
  if (token) {
    header.Authorization = `Bearer ${token}`;
  }

  wx.request({
    url: `${BASE_URL}${path}`,
    method,
    data,
    header,
    timeout: 8000,
    success(res) {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        resolve(res.data);
      } else if (res.statusCode === 401) {
        clearToken();
        reject(new Error('认证已过期'));
      } else {
        reject(new Error(res.data.error || `请求失败 (${res.statusCode})`));
      }
    },
    fail(err) {
      reject(new Error(err.errMsg || '网络请求失败'));
    },
  });
});

export const apiGet = (path) => request('GET', path);
export const apiPost = (path, data) => request('POST', path, data);
