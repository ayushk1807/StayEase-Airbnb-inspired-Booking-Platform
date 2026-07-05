import cloudinary from "../config/cloudinary.js";

export const uploadBuffer = (buffer, folder = "stayease") =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error) reject(error);
        else resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });

export const removeImages = async (images = []) => {
  const ids = images.map((image) => image.publicId).filter(Boolean);
  await Promise.all(ids.map((id) => cloudinary.uploader.destroy(id)));
};

