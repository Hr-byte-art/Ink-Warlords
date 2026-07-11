const { DataTypes } = require('sequelize');
const sequelize = require('../db');
const User = require('./User');

const GameProgress = sequelize.define('GameProgress', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  user_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    unique: true,
    references: {
      model: User,
      key: 'id',
    },
  },
  coins: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  unlocked_levels: {
    type: DataTypes.JSON,
    defaultValue: ['level_1'],
  },
  completed_levels: {
    type: DataTypes.JSON,
    defaultValue: {},
  },
  endless_best_wave: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  endless_last_map_id: {
    type: DataTypes.STRING(64),
    defaultValue: null,
  },
  settings: {
    type: DataTypes.JSON,
    defaultValue: { soundEnabled: true },
  },
  rank: {
    type: DataTypes.JSON,
    defaultValue: {
      rank: 1,
      stars: 0,
      score: 0,
      wins: 0,
      losses: 0,
      winStreak: 0,
      demotionProtected: false,
    },
  },
}, {
  tableName: 'game_progress',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

User.hasOne(GameProgress, { foreignKey: 'user_id', onDelete: 'CASCADE' });
GameProgress.belongsTo(User, { foreignKey: 'user_id' });

module.exports = GameProgress;
