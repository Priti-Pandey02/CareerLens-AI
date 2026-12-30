const express = require("express");
const authMiddleware = require("../middleware/authMiddleware");
const { handleResumeUpload } = require("../middleware/uploadMiddleware");
const {
    createAnalysis,
    getAnalyses,
    getAnalysisById,
    deleteAnalysis
} = require("../controllers/analysisController");

const router = express.Router();

router.use(authMiddleware);

router.post("/", handleResumeUpload, createAnalysis);
router.get("/", getAnalyses);
router.get("/:id", getAnalysisById);
router.delete("/:id", deleteAnalysis);

module.exports = router;
