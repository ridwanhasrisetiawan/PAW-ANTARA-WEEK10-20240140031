const { ChatHistory } = require('../models');
const sendResponse = require('../utils/response');

/**
 * Tentuin sessionId yang dipakai buat ngelompokin riwayat percakapan.
 * Prioritas:
 *  1. sessionId yang dikirim manual dari client (body/query), kalau frontend
 *     mau kelola id sesinya sendiri.
 *  2. req.sessionID bawaan express-session (dari cookie) -> default paling
 *     gampang karena app.js udah pasang middleware `session()`.
 */
function resolveSessionId(req) {
  return (req.body && req.body.sessionId) || (req.query && req.query.sessionId) || req.sessionID;
}

/**
 * Simpan satu baris pesan ke riwayat percakapan.
 * INI FUNGSI INTI-nya: cuma nulis ke database kalau `saveConsent` true.
 * Dipakai dari endpoint POST /api/chat/history maupun dipanggil langsung
 * dari chat.controller.js pas user chat sambil setuju disimpan.
 */
async function saveChatMessage({ sessionId, role, message, saveConsent }) {
  if (!saveConsent) return null;

  return ChatHistory.create({
    sessionId,
    role,
    message,
    saveConsent: true,
  });
}

// POST /api/chat/history
// Body: { sessionId?, role: 'user' | 'bot', message, saveHistory: true }
async function createChatHistory(req, res) {
  try {
    const { role, message, saveHistory } = req.body;
    const sessionId = resolveSessionId(req);

    // Fitur ini opt-in: kalau user belum menyetujui, jangan simpan apapun.
    if (!saveHistory) {
      return sendResponse(res, {
        message: 'User belum menyetujui penyimpanan riwayat, pesan tidak disimpan',
        data: { saved: false },
      });
    }

    if (!role || !['user', 'bot'].includes(role)) {
      return sendResponse(res, {
        code: 400,
        success: false,
        message: 'role wajib diisi dengan nilai "user" atau "bot"',
      });
    }

    if (!message || typeof message !== 'string' || !message.trim()) {
      return sendResponse(res, {
        code: 400,
        success: false,
        message: 'message wajib diisi',
      });
    }

    const history = await saveChatMessage({
      sessionId,
      role,
      message: message.trim(),
      saveConsent: true,
    });

    return sendResponse(res, {
      code: 201,
      message: 'Riwayat percakapan berhasil disimpan',
      data: history,
    });
  } catch (err) {
    return sendResponse(res, { code: 500, success: false, message: err.message });
  }
}

// GET /api/chat/history?sessionId=...
async function getChatHistory(req, res) {
  try {
    const sessionId = resolveSessionId(req);

    if (!sessionId) {
      return sendResponse(res, {
        code: 400,
        success: false,
        message: 'sessionId tidak ditemukan',
      });
    }

    const histories = await ChatHistory.findAll({
      where: { sessionId },
      order: [['createdAt', 'ASC']],
    });

    return sendResponse(res, {
      message: 'Riwayat percakapan berhasil diambil',
      data: histories,
    });
  } catch (err) {
    return sendResponse(res, { code: 500, success: false, message: err.message });
  }
}

// DELETE /api/chat/history?sessionId=...
// Bonus: biar user bisa "lupain"/hapus riwayat sesi ini kapan aja.
async function deleteChatHistory(req, res) {
  try {
    const sessionId = resolveSessionId(req);

    await ChatHistory.destroy({ where: { sessionId } });
    return sendResponse(res, { message: 'Riwayat percakapan berhasil dihapus' });
  } catch (err) {
    return sendResponse(res, { code: 500, success: false, message: err.message });
  }
}

module.exports = {
  resolveSessionId,
  saveChatMessage,
  createChatHistory,
  getChatHistory,
  deleteChatHistory,
};
