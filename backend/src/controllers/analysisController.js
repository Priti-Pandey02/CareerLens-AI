const mongoose = require("mongoose");
const Analysis = require("../models/Analysis");
const aiService = require("../services/aiService");

/**
 * POST /api/analysis
 * Forwards resume PDF + job description to the Python AI service and persists the result.
 */
async function createAnalysis(req, res) {
    try {
        const { jobDescription, jobTitle } = req.body || {};

        if (typeof jobDescription !== "string" || !jobDescription.trim()) {
            return res.status(400).json({
                success: false,
                message: "Job description is required."
            });
        }

        if (jobDescription.trim().length > 20000) {
            return res.status(400).json({
                success: false,
                message: "Job description cannot exceed 20000 characters."
            });
        }

        const aiResult = await aiService.analyzeResumeWithAI({
            fileBuffer: req.file.buffer,
            originalname: req.file.originalname,
            mimetype: req.file.mimetype,
            jobDescription: jobDescription.trim()
        });

        const cleanTitle =
            typeof jobTitle === "string" && jobTitle.trim()
                ? jobTitle.trim()
                : "Untitled Role";

        const analysis = await Analysis.create({
            userId: req.user.id,
            jobTitle: cleanTitle,
            jobDescription: jobDescription.trim(),
            resumeSkills: aiResult.resume_skills,
            jobSkills: aiResult.job_skills,
            matchedSkills: aiResult.matched_skills,
            missingSkills: aiResult.missing_skills,
            relatedSkills: aiResult.related_skills.map((item) => ({
                requiredSkill: item.required_skill,
                relatedResumeSkills: item.related_resume_skills || [],
                reason: item.reason
            })),
            skillCoverage: aiResult.skill_coverage,
            skillCoverageAvailable: Boolean(aiResult.skill_coverage_available),
            skillCoverageNote: aiResult.skill_coverage_note || null,
            semanticSimilarity: aiResult.semantic_similarity,
            similarityMethodNote: aiResult.similarity_method_note || "",
            matchScore: aiResult.overall_match_score,
            overallScoreAvailable: Boolean(aiResult.overall_score_available),
            overallScoreNote: aiResult.overall_score_note || null,
            recommendations: aiResult.recommendations.map((rec) => ({
                category: rec.category,
                title: rec.title,
                reason: rec.reason,
                priority: rec.priority || "medium"
            })),
            metadata: {
                pageCount: aiResult.metadata?.page_count || 0,
                charCount: aiResult.metadata?.char_count || 0,
                wordCount: aiResult.metadata?.word_count || 0
            }
        });

        return res.status(201).json({
            success: true,
            message: "Resume analysis completed and saved.",
            data: { analysis }
        });
    } catch (error) {
        if (error.name === "AIServiceError") {
            return res.status(error.statusCode || 502).json({
                success: false,
                message: error.message
            });
        }

        if (error.name === "ValidationError") {
            const firstMessage = Object.values(error.errors)[0]?.message;
            return res.status(400).json({
                success: false,
                message: firstMessage || "Invalid analysis data."
            });
        }

        console.error("Create analysis error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to complete analysis at this time."
        });
    }
}

/**
 * GET /api/analysis
 * Returns paginated analysis history for the authenticated user, newest first.
 */
async function getAnalyses(req, res) {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
        const skip = (page - 1) * limit;

        const [analyses, total] = await Promise.all([
            Analysis.find({ userId: req.user.id })
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Analysis.countDocuments({ userId: req.user.id })
        ]);

        return res.status(200).json({
            success: true,
            data: {
                analyses,
                pagination: {
                    page,
                    limit,
                    total,
                    totalPages: Math.ceil(total / limit) || 0
                }
            }
        });
    } catch (error) {
        console.error("Fetch analyses error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch analysis history."
        });
    }
}

/**
 * GET /api/analysis/:id
 * Returns a single analysis record if owned by the authenticated user.
 */
async function getAnalysisById(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).json({
                success: false,
                message: "Analysis not found."
            });
        }

        const analysis = await Analysis.findOne({
            _id: id,
            userId: req.user.id
        });

        if (!analysis) {
            return res.status(404).json({
                success: false,
                message: "Analysis not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: { analysis }
        });
    } catch (error) {
        console.error("Fetch analysis by ID error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch analysis."
        });
    }
}

/**
 * DELETE /api/analysis/:id
 * Deletes an analysis record if owned by the authenticated user.
 */
async function deleteAnalysis(req, res) {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(404).json({
                success: false,
                message: "Analysis not found."
            });
        }

        const deleted = await Analysis.findOneAndDelete({
            _id: id,
            userId: req.user.id
        });

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Analysis not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Analysis deleted successfully."
        });
    } catch (error) {
        console.error("Delete analysis error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Unable to delete analysis."
        });
    }
}

module.exports = {
    createAnalysis,
    getAnalyses,
    getAnalysisById,
    deleteAnalysis
};
