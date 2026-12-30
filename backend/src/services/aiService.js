const axios = require("axios");

const AI_REQUEST_TIMEOUT_MS = 30000;

class AIServiceError extends Error {
    constructor(message, statusCode = 502) {
        super(message);
        this.name = "AIServiceError";
        this.statusCode = statusCode;
    }
}

function validateAIResponse(data) {
    if (!data || typeof data !== "object" || data.success !== true) {
        throw new AIServiceError(
            "Received an invalid response from the AI analysis service.",
            502
        );
    }

    const requiredArrayFields = [
        "matched_skills",
        "missing_skills",
        "related_skills",
        "resume_skills",
        "job_skills",
        "recommendations"
    ];

    for (const field of requiredArrayFields) {
        if (!Array.isArray(data[field])) {
            throw new AIServiceError(
                `AI service response missing expected array field: ${field}.`,
                502
            );
        }
    }

    if (typeof data.semantic_similarity !== "number") {
        throw new AIServiceError(
            "AI service response missing numeric semantic_similarity.",
            502
        );
    }

    if (
        data.skill_coverage !== null &&
        typeof data.skill_coverage !== "number"
    ) {
        throw new AIServiceError(
            "AI service response has invalid skill_coverage type.",
            502
        );
    }

    if (
        data.overall_match_score !== null &&
        typeof data.overall_match_score !== "number"
    ) {
        throw new AIServiceError(
            "AI service response has invalid overall_match_score type.",
            502
        );
    }
}

/**
 * Forwards an in-memory PDF buffer and job description to the Python FastAPI /analyze endpoint.
 */
async function analyzeResumeWithAI({
    fileBuffer,
    originalname,
    mimetype,
    jobDescription,
    httpClient = axios
}) {
    const configuredUrl = process.env.AI_SERVICE_URL;
    if (!configuredUrl && process.env.NODE_ENV === "production") {
        throw new AIServiceError(
            "AI_SERVICE_URL is not configured in production.",
            503
        );
    }

    const aiServiceUrl = (
        configuredUrl || "http://localhost:8000"
    ).replace(/\/+$/, "");

    const formData = new FormData();
    const pdfBlob = new Blob([fileBuffer], {
        type: mimetype || "application/pdf"
    });
    formData.append("resume", pdfBlob, originalname || "resume.pdf");
    formData.append("job_description", jobDescription);

    const requestConfig = { timeout: AI_REQUEST_TIMEOUT_MS };
    if (process.env.AI_SERVICE_API_KEY) {
        requestConfig.headers = {
            "X-API-Key": process.env.AI_SERVICE_API_KEY
        };
    }

    try {
        const response = await httpClient.post(
            `${aiServiceUrl}/analyze`,
            formData,
            requestConfig
        );

        validateAIResponse(response.data);
        return response.data;
    } catch (error) {
        if (error instanceof AIServiceError) {
            throw error;
        }

        if (error.response) {
            const upstreamStatus = error.response.status;
            const detail =
                error.response.data?.detail ||
                "AI service rejected the analysis request.";

            if (upstreamStatus === 400 || upstreamStatus === 422) {
                throw new AIServiceError(detail, upstreamStatus);
            }

            throw new AIServiceError(
                "AI analysis service returned an unexpected error.",
                502
            );
        }

        if (
            error.code === "ECONNREFUSED" ||
            error.code === "ENOTFOUND" ||
            error.code === "ECONNABORTED" ||
            error.code === "ETIMEDOUT" ||
            error.request
        ) {
            throw new AIServiceError(
                "AI analysis service is currently unavailable. Please try again later.",
                503
            );
        }

        throw new AIServiceError(
            "Failed to communicate with AI analysis service.",
            502
        );
    }
}

module.exports = {
    analyzeResumeWithAI,
    validateAIResponse,
    AIServiceError
};
