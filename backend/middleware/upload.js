const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');
const path = require('path');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const storage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => {
    const isImage = /\.(jpg|jpeg|png)$/i.test(file.originalname);
    return {
      folder: 'school_admission',
      resource_type: isImage ? 'image' : 'raw',
      format: isImage ? 'jpg' : undefined,
      public_id: `${file.fieldname}_${Date.now()}`,
      transformation: file.fieldname === 'studentPhoto'
        ? [{ width: 400, height: 400, crop: 'fill', gravity: 'face' }]
        : undefined,
    };
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /jpeg|jpg|png|pdf/;
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowed.test(ext)) cb(null, true);
  else cb(new Error('Only jpg, png, pdf files allowed'));
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = upload;
module.exports.cloudinary = cloudinary;
