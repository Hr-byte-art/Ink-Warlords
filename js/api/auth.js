import { apiPost, setToken, getToken, isLogin } from './client';

// 上线前必改：正式环境需置为 false，走真实 wx.login 换取 code 登录。
// dev 模式下调用后端 /api/auth/dev-login 直接以昵称登录，仅供开发者工具调试。
const isDevMode = true;

export { isLogin };
export const getAuthToken = getToken;

export const login = () => {
  if (isDevMode) {
    return apiPost('/api/auth/dev-login', { nickname: '测试玩家' })
      .then((data) => {
        setToken(data.token);
        return data;
      })
      .catch((err) => {
        console.error('开发模式登录失败:', err);
        throw err;
      });
  }

  return new Promise((resolve, reject) => {
    wx.login({
      success(res) {
        if (!res.code) {
          reject(new Error('wx.login 未返回 code'));
          return;
        }
        apiPost('/api/auth/login', { code: res.code })
          .then((data) => {
            setToken(data.token);
            resolve(data);
          })
          .catch(reject);
      },
      fail(err) {
        reject(new Error(err.errMsg || 'wx.login 失败'));
      },
    });
  });
};
