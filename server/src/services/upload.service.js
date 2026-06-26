const cloudinary = require('../config/cloudinary');

/**
 * Uploads an in-memory file buffer (from multer.memoryStorage) to Cloudinary.
 * @param {Buffer} buffer
 * @param {string} folder - e.g. "restaurants", "menu-items", "avatars"
 * @returns {Promise<{url: string, publicId: string}>}
 */
function uploadBufferToCloudinary(buffer, folder = 'misc') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: `zomato-clone/${folder}`, resource_type: 'image' },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
}

async function uploadMultipleBuffers(files = [], folder = 'misc') {
  return Promise.all(files.map((file) => uploadBufferToCloudinary(file.buffer, folder)));
}

async function deleteFromCloudinary(publicId) {
  if (!publicId) return null;
  return cloudinary.uploader.destroy(publicId);
}

module.exports = { uploadBufferToCloudinary, uploadMultipleBuffers, deleteFromCloudinary };
