const { askGemini } = require('../services/gemini.service');
const sendResponse = require('../utils/response');
const { saveChatMessage, resolveSessionId } = require('./chatHistory.controller');

async function chat(req, res) {
  try {
    const { message, saveHistory } = req.body;
    const sessionId = resolveSessionId(req);

    const reply = await askGemini(message);

    // Fitur riwayat percakapan: cuma disimpan kalau user setuju (saveHistory: true)
    if (saveHistory) {
      await saveChatMessage({ sessionId, role: 'user', message, saveConsent: true });
      await saveChatMessage({ sessionId, role: 'bot', message: reply, saveConsent: true });
    }

    return sendResponse(res, {
      message: 'Berhasil dapat balasan',
      data: { reply, sessionId, historySaved: !!saveHistory },
    });
  } catch (err) {
    console.error('Gemini error:', err.message);
    return sendResponse(res, {
      code: 500,
      success: false,
      message: 'Gagal menghubungi AI, coba lagi nanti',
    });
  }
}

module.exports = { chat };
