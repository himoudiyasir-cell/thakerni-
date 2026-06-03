const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
app.use(cors());
// هذا السطر يخبر السيرفر بأن يفتح مجلد client للجميع
app.use('/client', express.static(path.join(__dirname, '../client')));

// هذا السطر يجعل السيرفر يرسل ملف index.html عند الدخول للرابط الأساسي
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../client/index.html'));
});


const PORT = 3000;



// Middleware

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// مجلد الصور
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// المسارات
app.use('/api/auth', require('./routes/auth'));
app.use('/api/items', require('./routes/items'));

// تشغيل السيرفر
app.listen(PORT, '0.0.0.0' , () => {
  console.log(`🚀 السيرفر يعمل على: http://localhost:${PORT}`);
});