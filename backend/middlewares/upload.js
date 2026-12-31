const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const allowedExtensions = new Set(['.pdf', '.docx', '.txt', '.md']);
const allowedMimeTypes = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
  'text/markdown',
  'application/octet-stream',
]);

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const safeBase = path.basename(file.originalname, extension)
      .replace(/[^a-zA-Z0-9_-]/g, '-')
      .slice(0, 60) || 'document';
    cb(null, `${Date.now()}-${require('crypto').randomUUID()}-${safeBase}${extension}`);
  },
});

const fileFilter = (req, file, cb) => {
  const extension = path.extname(file.originalname).toLowerCase();
  if (!allowedExtensions.has(extension) || !allowedMimeTypes.has(file.mimetype)) {
    return cb(new Error('Invalid file type. Allowed formats: PDF, DOCX, TXT and Markdown.'));
  }
  return cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 1,
  },
});

const handleUploadError = (error, req, res, next) => {
  if (!error) return next();
  if (error instanceof multer.MulterError) {
    const messages = {
      LIMIT_FILE_SIZE: 'File size exceeds the 25MB upload limit.',
      LIMIT_FILE_COUNT: 'Only one file can be uploaded per request.',
      LIMIT_UNEXPECTED_FILE: 'Unexpected upload field. Use the "file" field.',
    };
    return res.status(400).json({
      error: messages[error.code] || 'The uploaded file could not be processed.',
    });
  }
  if (error.message.startsWith('Invalid file type')) {
    return res.status(400).json({ error: error.message });
  }
  return next(error);
};

module.exports = { upload, handleUploadError };
