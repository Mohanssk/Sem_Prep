const express = require('express');
const multer = require('multer');

const { uploadNote, listNotes, downloadNote } = require('../controllers/noteController');
const { authMiddleware } = require('../middleware/auth');

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype !== 'application/pdf') {
      return cb(new Error('Only PDF files are allowed.'));
    }
    return cb(null, true);
  },
});

router.get('/', authMiddleware, listNotes);
router.post('/upload', authMiddleware, upload.single('pdf'), uploadNote);
router.get('/:id/download', authMiddleware, downloadNote);

module.exports = router;
