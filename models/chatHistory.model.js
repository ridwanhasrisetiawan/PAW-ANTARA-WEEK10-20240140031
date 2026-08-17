const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

/**
 * ChatHistory
 * -----------
 * Nyimpen riwayat percakapan antara user & bot.
 *
 * Endpoint /api/chat sifatnya publik (gak ada login/register buat pengunjung),
 * jadi riwayat dikelompokkan pakai `sessionId` (diambil otomatis dari
 * express-session/cookie milik browser pengunjung, lihat resolveSessionId()
 * di controllers/chatHistory.controller.js).
 *
 * Fitur ini SENGAJA opt-in: baris di tabel ini cuma akan dibikin kalau
 * user beneran menyetujui penyimpanan riwayat (`saveHistory: true`
 * dikirim dari client). Kolom `saveConsent` ikut dicatat sebagai jejak
 * bahwa baris tsb memang disimpan atas persetujuan user.
 */
const ChatHistory = sequelize.define(
  'ChatHistory',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    sessionId: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    role: {
      // 'user' -> pesan yang dikirim pengunjung
      // 'bot'  -> balasan dari CS Bot (Gemini)
      type: DataTypes.ENUM('user', 'bot'),
      allowNull: false,
    },
    message: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    saveConsent: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
  },
  {
    tableName: 'chat_histories',
    timestamps: true,
    indexes: [{ fields: ['sessionId'] }],
  }
);

module.exports = ChatHistory;
