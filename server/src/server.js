const http = require('http');
const sequelize = require('./db');
const app = require('./app');
const config = require('./config');
const { initSocketServer } = require('./socket');

// 加载所有模型，确保关联注册
require('./models/User');
require('./models/RankRecord');
require('./models/Room');
require('./models/Battle');
require('./models/GameProgress');
require('./models/LeaderboardEntry');
require('./models/MatchHistory');

const start = async () => {
  try {
    await sequelize.authenticate();
    console.log('MySQL 连接成功');

    await sequelize.sync({ alter: config.nodeEnv === 'development' });
    console.log('数据库模型同步完成');

    const server = http.createServer(app);
    initSocketServer(server);

    server.listen(config.port, () => {
      console.log(`服务器运行在 http://localhost:${config.port}`);
      console.log(`环境: ${config.nodeEnv}`);
    });
  } catch (err) {
    console.error('启动失败:', err.message);
    // 数据库连接类错误给出清晰引导，避免只留一行报错
    if (err.name && (err.name.includes('Connection') || err.name.includes('Sequelize'))) {
      console.error('[提示] 无法连接 MySQL，请检查：');
      console.error('  1. MySQL 服务是否已启动（默认端口 3306）');
      console.error(`  2. 数据库 "${config.db.database}" 是否已创建`);
      console.error('  3. server/.env 中的 MYSQL_HOST/PORT/USER/PASSWORD 是否正确');
      console.error('     创建数据库示例: CREATE DATABASE text_tower CHARACTER SET utf8mb4;');
    }
    process.exit(1);
  }
};

start();
