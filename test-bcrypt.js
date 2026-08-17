// Jalankan dengan: node test-bcrypt.js
// Kalau muncul "bcrypt OK, hash: $2b$..." berarti bcrypt sudah beres.
const bcrypt = require('bcrypt');

bcrypt.hash('test123', 10)
  .then((hash) => {
    console.log('bcrypt OK, hash:', hash);
  })
  .catch((err) => {
    console.log('bcrypt GAGAL:', err.message);
  });
