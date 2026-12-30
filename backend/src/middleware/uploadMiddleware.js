const multer = require("multer");

const MAX_FILE_SIZE_MB = Number(process.env.MAX_FILE_SIZE_MB) || 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
    "application/pdf",
    "application/x-pdf",
    "application/octet-stream"
]);

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_FILE_SIZE_BYTES,
        files: 1
    },
    fileFilter(_req, file, cb) {
        const isPdfExtension =
            typeof file.originalname === "string" &&
            file.originalname.toLowerCase().endsWith(".pdf");
        const isAllowedMime = ALLOWED_MIME_TYPES.has(file.mimetype);

        if (!isPdfExtension || !isAllowedMime) {
            const err = new Error("Only PDF files (.pdf) are allowed.");
            err.statusCode = 400;
            return cb(err);
        }
        return cb(null, true);
    }
});

/**
 * In-memory PDF upload middleware with size, MIME, and %PDF- signature checks.
 * Never persists uploaded files to disk.
 */
function handleResumeUpload(req, res, next) {
    const singleUpload = upload.single("resume");

    singleUpload(req, res, (err) => {
        if (err) {
            if (err instanceof multer.MulterError) {
                if (err.code === "LIMIT_FILE_SIZE") {
                    return res.status(400).json({
                        success: false,
                        message: `PDF file exceeds the maximum allowed size of ${MAX_FILE_SIZE_MB} MB.`
                    });
                }
                return res.status(400).json({
                    success: false,
                    message: `File upload error: ${err.message}`
                });
            }

            return res.status(err.statusCode || 400).json({
                success: false,
                message: err.message || "Invalid file upload."
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Resume PDF file is required."
            });
        }

        if (!req.file.buffer || req.file.buffer.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Uploaded PDF file is empty (0 bytes)."
            });
        }

        const header = req.file.buffer.subarray(0, 5).toString("ascii");
        if (header !== "%PDF-") {
            return res.status(400).json({
                success: false,
                message: "Invalid PDF file signature."
            });
        }

        return next();
    });
}

module.exports = {
    handleResumeUpload,
    MAX_FILE_SIZE_BYTES
};
