const { Readable } = require("stream");
const { cloudinary } = require("../config/cloudinary");
const { asyncHandler } = require("../utils/asyncHandler");

const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    const error = new Error("No file uploaded");
    error.statusCode = 400;
    throw error;
  }

  const uploadResult = await new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "noir-oudh/products",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      },
    );
    Readable.from(req.file.buffer).pipe(stream);
  });

  res.status(201).json({
    success: true,
    file: {
      filename: uploadResult.public_id,
      path: uploadResult.secure_url,
      publicId: uploadResult.public_id,
      mimetype: req.file.mimetype,
      size: req.file.size,
    },
  });
});

module.exports = { uploadImage };
