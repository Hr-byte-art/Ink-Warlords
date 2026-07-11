const { DataTypes } = require('sequelize');
const sequelize = require('../db');
const User = require('./User');
const Room = require('./Room');

const Battle = sequelize.define('Battle', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  room_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: Room,
      key: 'id',
    },
  },
  player1_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
  },
  player2_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: User,
      key: 'id',
    },
  },
  winner_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: User,
      key: 'id',
    },
  },
  player1_rank_before: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  player1_rank_after: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  player1_score_before: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  player1_score_after: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  player2_rank_before: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  player2_rank_after: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  player2_score_before: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  player2_score_after: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  duration_ms: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
}, {
  tableName: 'battles',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

Room.hasOne(Battle, { foreignKey: 'room_id', onDelete: 'CASCADE' });
Battle.belongsTo(Room, { foreignKey: 'room_id' });

User.hasMany(Battle, { as: 'Player1Battles', foreignKey: 'player1_id', onDelete: 'CASCADE' });
User.hasMany(Battle, { as: 'Player2Battles', foreignKey: 'player2_id', onDelete: 'CASCADE' });
User.hasMany(Battle, { as: 'WinnerBattles', foreignKey: 'winner_id', onDelete: 'SET NULL' });

Battle.belongsTo(User, { as: 'Player1', foreignKey: 'player1_id' });
Battle.belongsTo(User, { as: 'Player2', foreignKey: 'player2_id' });
Battle.belongsTo(User, { as: 'Winner', foreignKey: 'winner_id' });

module.exports = Battle;
