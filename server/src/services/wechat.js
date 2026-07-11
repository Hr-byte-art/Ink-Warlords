const axios = require('axios');
const config = require('../config');

const code2Session = async (code) => {
  const url = config.wx.code2SessionUrl;
  const params = {
    appid: config.wx.appid,
    secret: config.wx.secret,
    js_code: code,
    grant_type: 'authorization_code',
  };

  const response = await axios.get(url, { params });
  const data = response.data;

  if (data.errcode) {
    throw new Error(`微信登录失败: ${data.errmsg} (code: ${data.errcode})`);
  }

  return {
    openid: data.openid,
    session_key: data.session_key,
    unionid: data.unionid || null,
  };
};

module.exports = { code2Session };
