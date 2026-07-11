const { DataTypes } = require('sequelize');
const sequelize = require('../db');
const User = require('./User');

const Room = sequelize.define('Room', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  type: {
    type: DataTypes.ENUM('quick', 'friend'),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('waiting', 'playing', 'finished'),
    defaultValue: 'waiting',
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
    allowNull: true,
    references: {
      model: User,
      key: 'id',
    },
  },
  player1_ready: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  player2_ready: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  game_state: {
    type: DataTypes.JSON,
    defaultValue: null,
  },
  result: {
    type: DataTypes.JSON,
    defaultValue: null,
  },
  friend_code: {
    type: DataTypes.STRING(6),
    allowNull: true,
  },
  expires_at: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'rooms',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

User.hasMany(Room, { as: 'Player1Rooms', foreignKey: 'player1_id', onDelete: 'CASCADE' });
User.hasMany(Room, { as: 'Player2Rooms', foreignKey: 'player2_id', onDelete: 'CASCADE' });
Room.belongsTo(User, { as: 'Player1', foreignKey: 'player1_id' });
Room.belongsTo(User, { as: 'Player2', foreignKey: 'player2_id' });

module.exports = Room;
