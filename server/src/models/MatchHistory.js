const { DataTypes } = require('sequelize');
const sequelize = require('../db');
const User = require('./User');

const MatchHistory = sequelize.define('MatchHistory', {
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
  opponent_rank: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  opponent_score: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  result: {
    type: DataTypes.STRING(8),
    allowNull: false,
  },
  star_change: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
  score_change: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
  },
}, {
  tableName: 'match_history',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: false,
});

User.hasMany(MatchHistory, { foreignKey: 'user_id', onDelete: 'CASCADE' });
MatchHistory.belongsTo(User, { foreignKey: 'user_id' });

module.exports = MatchHistory;