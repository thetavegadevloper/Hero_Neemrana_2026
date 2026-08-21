const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + "-" + file.originalname;
    cb(null, uniqueName);
  }
});

const allowedTypes = /jpeg|jpg|png|mp4|mov|pdf|doc|docx|xlsx/;

const fileFilter = (req, file, cb) => {
  const ext = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );
  if (ext) cb(null, true);
  else cb(new Error("Unsupported file type"));
};

module.exports = multer({
  storage,
  fileFilter,
  limits: { fileSize: 200 * 1024 * 1024 } // 200MB
});