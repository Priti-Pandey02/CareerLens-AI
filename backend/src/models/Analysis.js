const mongoose = require("mongoose");

const relatedSkillSchema = new mongoose.Schema(
    {
        requiredSkill: { type: String, required: true, trim: true },
        relatedResumeSkills: { type: [String], default: [] },
        reason: { type: String, required: true, trim: true }
    },
    { _id: false }
);

const recommendationSchema = new mongoose.Schema(
    {
        category: { type: String, required: true, trim: true },
        title: { type: String, required: true, trim: true },
        reason: { type: String, required: true, trim: true },
        priority: {
            type: String,
            enum: ["high", "medium", "low"],
            default: "medium"
        }
    },
    { _id: false }
);

const analysisSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: [true, "User reference is required"],
            index: true
        },
        jobTitle: {
            type: String,
            trim: true,
            maxlength: [150, "Job title cannot exceed 150 characters"],
            default: "Untitled Role"
        },
        jobDescription: {
            type: String,
            required: [true, "Job description is required"],
            trim: true,
            maxlength: [20000, "Job description cannot exceed 20000 characters"]
        },
        resumeSkills: {
            type: [String],
            default: []
        },
        jobSkills: {
            type: [String],
            default: []
        },
        matchedSkills: {
            type: [String],
            default: []
        },
        missingSkills: {
            type: [String],
            default: []
        },
        relatedSkills: {
            type: [relatedSkillSchema],
            default: []
        },
        skillCoverage: {
            type: Number,
            min: 0,
            max: 100,
            default: null
        },
        skillCoverageAvailable: {
            type: Boolean,
            default: false
        },
        skillCoverageNote: {
            type: String,
            default: null
        },
        semanticSimilarity: {
            type: Number,
            required: [true, "Semantic similarity score is required"],
            min: 0,
            max: 100
        },
        similarityMethodNote: {
            type: String,
            default: ""
        },
        matchScore: {
            type: Number,
            min: 0,
            max: 100,
            default: null
        },
        overallScoreAvailable: {
            type: Boolean,
            default: false
        },
        overallScoreNote: {
            type: String,
            default: null
        },
        recommendations: {
            type: [recommendationSchema],
            default: []
        },
        metadata: {
            pageCount: { type: Number, min: 0, default: 0 },
            charCount: { type: Number, min: 0, default: 0 },
            wordCount: { type: Number, min: 0, default: 0 }
        },
        createdAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        versionKey: false
    }
);

analysisSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model("Analysis", analysisSchema);
