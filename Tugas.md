# Tugas 10 — Implementasi AI (Chat History)

**Nama:**
**NIM:**
**Kelas:**

## Ringkasan

Menambahkan fitur penyimpanan riwayat percakapan (message history) pada CS Bot API,
aktif hanya kalau user menyetujui penyimpanan (`saveHistory: true`), plus halaman
"Chat with AI" sederhana (HTML + Tailwind) buat nyobain fiturnya langsung dari browser.

## Yang ditambahkan

- `models/chatHistory.model.js` — tabel `chat_histories` (`sessionId`, `role`, `message`, `saveConsent`)
- `controllers/chatHistory.controller.js` — endpoint create (`createChatHistory`) & read (`getChatHistory`)
- `controllers/chat.controller.js` — disambungin ke `saveChatMessage` supaya `/api/chat` bisa auto-save riwayat kalau `saveHistory: true`
- `routes/chat.routes.js` — nambah `POST /api/chat/history`, `GET /api/chat/history`, `DELETE /api/chat/history` (bonus)
- `public/index.html` — halaman "Chat with AI" (toggle consent riwayat + tombol muat riwayat)

Struktur dasar (`config/`, `middlewares/`, model & controller admin/produk) **tidak diubah**,
sesuai catatan di soal.

## Kontrak API

### Chat

| Method | Endpoint  | Auth   | Body                        | Keterangan |
|--------|-----------|--------|------------------------------|------------|
| POST   | /api/chat | publik | `{ message, saveHistory? }` | Kirim pertanyaan ke bot. `saveHistory: true` → pesan user & balasan bot otomatis disimpan sebagai riwayat sesi ini. |

Contoh request:
```json
{ "message": "kaos polos ada warna apa aja?", "saveHistory": true }
```

Contoh response:
```json
{
  "code": 200,
  "success": true,
  "message": "Berhasil dapat balasan",
  "data": {
    "reply": "Kaos polos kami tersedia dalam beberapa warna...",
    "sessionId": "s%3Aabc123...",
    "historySaved": true
  }
}
```

### Riwayat percakapan (Message History) — fitur baru

Opt-in: baris riwayat cuma dibuat kalau `saveHistory: true` dikirim dari client.
Riwayat dikelompokkan pakai `sessionId` (default dari cookie session `express-session`;
boleh juga dikirim manual di body/query kalau mau kelola sesi sendiri dari frontend).

| Method | Endpoint          | Auth   | Body / Query                                                    | Keterangan |
|--------|--------------------|--------|--------------------------------------------------------------------|------------|
| POST   | /api/chat/history   | publik | `{ sessionId?, role: "user"\|"bot", message, saveHistory: true }` | Simpan satu pesan riwayat manual. Kalau `saveHistory` bukan `true`, tidak ada yang disimpan. |
| GET    | /api/chat/history   | publik | `?sessionId=...` (opsional)                                        | Ambil riwayat percakapan sesi ini, urut dari yang paling lama. |
| DELETE | /api/chat/history   | publik | `?sessionId=...` (opsional)                                        | Bonus: hapus semua riwayat percakapan sesi ini. |

Contoh request create manual:
```json
POST /api/chat/history
{ "role": "user", "message": "halo", "saveHistory": true }
```

Contoh response create:
```json
{
  "code": 201,
  "success": true,
  "message": "Riwayat percakapan berhasil disimpan",
  "data": {
    "id": 1,
    "sessionId": "abc123",
    "role": "user",
    "message": "halo",
    "saveConsent": true,
    "createdAt": "2026-08-18T10:00:00.000Z"
  }
}
```

Contoh response kalau `saveHistory` tidak dikirim/`false`:
```json
{
  "code": 200,
  "success": true,
  "message": "User belum menyetujui penyimpanan riwayat, pesan tidak disimpan",
  "data": { "saved": false }
}
```

Contoh response read:
```json
{
  "code": 200,
  "success": true,
  "message": "Riwayat percakapan berhasil diambil",
  "data": [
    { "id": 1, "sessionId": "abc123", "role": "user", "message": "kaos polos ada warna apa aja?", "createdAt": "..." },
    { "id": 2, "sessionId": "abc123", "role": "bot", "message": "Kaos polos kami tersedia dalam beberapa warna...", "createdAt": "..." }
  ]
}
```

## Tampilan (screenshot)

> Isi bagian ini dengan screenshot kamu sendiri sebelum submit.

### Halaman "Chat with AI"
`(taruh screenshot halaman public/index.html di sini)`

### Contoh chat + toggle "Simpan riwayat" aktif
`(taruh screenshot di sini)`

### Contoh hasil `GET /api/chat/history` (via halaman atau Postman)
`(taruh screenshot di sini)`

### Contoh test di Postman (opsional, buat bukti tambahan)
`(taruh screenshot di sini)`

## Cara jalanin

Lihat `README.md` — ringkasnya: `npm install` → isi `.env` → `CREATE DATABASE cs_bot_db;`
→ `npm run seed` → `npm run dev` → buka `http://localhost:3000`.
