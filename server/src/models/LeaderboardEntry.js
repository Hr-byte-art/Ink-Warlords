const { DataTypes } = require('sequelize');
const sequelize = require('../db');
const User = require('./User');

const LeaderboardEntry = sequelize.define('LeaderboardEntry', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
  },
  best_wave: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  nickname: {
    type: DataTypes.STRING(64),
    defaultValue: null,
  },
}, {
  tableName: 'leaderboard',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

User.hasMany(LeaderboardEntry, { foreignKey: 'user_id', onDelete: 'CASCADE' });
LeaderboardEntry.belongsTo(User, { foreignKey: 'user_id' });

module.exports = LeaderboardEntry;
