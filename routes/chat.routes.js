const express = require('express');
const router = express.Router();
const validateChatInput = require('../middlewares/validateChatInput.middleware');
const { chat } = require('../controllers/chat.controller');
const {
  createChatHistory,
  getChatHistory,
  deleteChatHistory,
} = require('../controllers/chatHistory.controller');

// endpoint public, user gak perlu login buat nanya ke CS bot
// kirim { message, saveHistory: true } biar riwayatnya otomatis kesimpen
router.post('/', validateChatInput, chat);

// --- Fitur riwayat percakapan (message history) ---
// Create: simpan satu pesan riwayat secara manual (aktif kalau saveHistory: true)
router.post('/history', createChatHistory);
// Read: tampilkan kembali riwayat percakapan yang sudah tersimpan
router.get('/history', getChatHistory);
// Bonus: hapus riwayat percakapan sesi ini
router.delete('/history', deleteChatHistory);

module.exports = router;
