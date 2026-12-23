import process from "node:process";
import { v2 as cloudinary } from "cloudinary";
import { config } from "./config.js";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
  timeout: 30000,
});

// Upload buffer (dari multer memoryStorage) -> { url, publicId }
export const uploadImage = (buffer) =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        { folder: config.cloudinaryFolder, resource_type: "image" },
        (err, result) => (err ? reject(err) : resolve({ url: result.secure_url, publicId: result.public_id })),
      )
      .end(buffer);
  });

export const removeImage = async (publicId) => {
  if (!publicId) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (e) {
    console.error("Gagal hapus gambar Cloudinary:", e.message);
  }
};
