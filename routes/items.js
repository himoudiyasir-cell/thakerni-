const express = require('express');
const multer = require('multer');
const path = require('path');
const db = require('../database');
const router = express.Router();

// إعداد رفع الصور
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});
const upload = multer({ storage });

// إنشاء مجلد uploads إذا لم يكن موجوداً
const fs = require('fs');
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// إضافة غرض جديد
router.post('/add', upload.single('photo'), (req, res) => {
  const { userId, name, description, category, latitude, longitude, locationName } = req.body;
  const photoPath = req.file ? `/uploads/${req.file.filename}` : null;

  db.run(
    `INSERT INTO items (user_id, name, description, category, photo_path, latitude, longitude, location_name) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [userId, name, description, category, photoPath, latitude, longitude, locationName],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ 
        message: 'تم إضافة الغرض بنجاح', 
        itemId: this.lastID 
      });
    }
  );
});

// جلب أغراض المستخدم
router.get('/user/:userId', (req, res) => {
  const { userId } = req.params;
  
  db.all(
    'SELECT * FROM items WHERE user_id = ? ORDER BY created_at DESC',
    [userId],
    (err, items) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json(items);
    }
  );
});

// جلب غرض واحد
router.get('/:id', (req, res) => {
  db.get(
    'SELECT * FROM items WHERE id = ?',
    [req.params.id],
    (err, item) => {
      if (err) return res.status(500).json({ error: err.message });
      if (!item) return res.status(404).json({ error: 'الغرض غير موجود' });
      res.json(item);
    }
  );
});

// حذف غرض
router.delete('/:id', (req, res) => {
  db.run('DELETE FROM items WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: 'تم الحذف بنجاح' });
  });
});

module.exports = router;