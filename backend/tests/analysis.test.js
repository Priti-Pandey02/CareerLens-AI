const { describe, it, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test_jwt_secret_for_unit_tests";

const app = require("../src/app");
const Analysis = require("../src/models/Analysis");
const aiService = require("../src/services/aiService");
const { MAX_FILE_SIZE_BYTES } = require("../src/middleware/uploadMiddleware");

const VALID_SAMPLE_AI_RESPONSE = {
    success: true,
    overall_match_score: 76.5,
    overall_score_available: true,
    overall_score_note: null,
    skill_coverage: 80.0,
    skill_coverage_available: true,
    skill_coverage_note: null,
    semantic_similarity: 71.25,
    similarity_method_note: "Baseline lexical similarity computed using scikit-learn TfidfVectorizer.",
    matched_skills: ["Python", "FastAPI", "Docker"],
    missing_skills: ["PostgreSQL"],
    related_skills: [
        {
            required_skill: "PostgreSQL",
            related_resume_skills: ["MongoDB"],
            reason: "Your resume shows MongoDB, which is related to PostgreSQL."
        }
    ],
    resume_skills: ["Python", "FastAPI", "Docker", "MongoDB"],
    job_skills: ["Python", "FastAPI", "Docker", "PostgreSQL"],
    total_required_skills: 4,
    total_matched_skills: 3,
    recommendations: [
        {
            category: "missing_skill",
            title: "Build foundational skills in: PostgreSQL",
            reason: "PostgreSQL appears in the job description but not in the resume.",
            priority: "high"
        }
    ],
    metadata: {
        page_count: 1,
        char_count: 120,
        word_count: 18
    }
};

function startTestServer() {
    return new Promise((resolve) => {
        const server = http.createServer(app);
        server.listen(0, "127.0.0.1", () => {
            const { port } = server.address();
            resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
        });
    });
}

function makeAuthToken(userId = new mongoose.Types.ObjectId().toString()) {
    return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "1h" });
}

describe("Analysis Model Validation", () => {
    it("fails validation when required fields are missing", async () => {
        const doc = new Analysis({});
        await assert.rejects(() => doc.validate(), (err) => {
            return Boolean(
                err.errors.userId &&
                err.errors.jobDescription &&
                err.errors.semanticSimilarity
            );
        });
    });

    it("accepts valid analysis data including nullable skillCoverage and matchScore", async () => {
        const doc = new Analysis({
            userId: new mongoose.Types.ObjectId(),
            jobTitle: "Backend Engineer",
            jobDescription: "Seeking collaborative engineer.",
            semanticSimilarity: 42.5,
            skillCoverage: null,
            skillCoverageAvailable: false,
            matchScore: null,
            overallScoreAvailable: false
        });
        await doc.validate();
    });

    it("rejects out-of-range scores", async () => {
        const doc = new Analysis({
            userId: new mongoose.Types.ObjectId(),
            jobDescription: "Python developer",
            semanticSimilarity: 120
        });
        await assert.rejects(() => doc.validate(), (err) => {
            return Boolean(err.errors.semanticSimilarity);
        });
    });
});

describe("AI Service Client", () => {
    it("forwards multipart form-data and validates Python /analyze response", async () => {
        let capturedUrl = null;
        let capturedBody = null;

        const mockHttpClient = {
            async post(url, body) {
                capturedUrl = url;
                capturedBody = body;
                return { data: VALID_SAMPLE_AI_RESPONSE };
            }
        };

        const result = await aiService.analyzeResumeWithAI({
            fileBuffer: Buffer.from("%PDF-1.4\n%test"),
            originalname: "resume.pdf",
            mimetype: "application/pdf",
            jobDescription: "Python FastAPI developer",
            httpClient: mockHttpClient
        });

        assert.ok(capturedUrl.endsWith("/analyze"));
        assert.ok(capturedBody instanceof FormData);
        assert.equal(result.overall_match_score, 76.5);
    });

    it("throws 503 AIServiceError when Python service is unreachable", async () => {
        const mockHttpClient = {
            async post() {
                const err = new Error("connect ECONNREFUSED 127.0.0.1:8000");
                err.code = "ECONNREFUSED";
                throw err;
            }
        };

        await assert.rejects(
            () =>
                aiService.analyzeResumeWithAI({
                    fileBuffer: Buffer.from("%PDF-1.4\n%test"),
                    originalname: "resume.pdf",
                    mimetype: "application/pdf",
                    jobDescription: "Python developer",
                    httpClient: mockHttpClient
                }),
            (err) => err.name === "AIServiceError" && err.statusCode === 503
        );
    });

    it("throws 503 AIServiceError on AI service timeout (ECONNABORTED)", async () => {
        const mockHttpClient = {
            async post() {
                const err = new Error("timeout of 30000ms exceeded");
                err.code = "ECONNABORTED";
                throw err;
            }
        };

        await assert.rejects(
            () =>
                aiService.analyzeResumeWithAI({
                    fileBuffer: Buffer.from("%PDF-1.4\n%test"),
                    originalname: "resume.pdf",
                    mimetype: "application/pdf",
                    jobDescription: "Python developer",
                    httpClient: mockHttpClient
                }),
            (err) => err.name === "AIServiceError" && err.statusCode === 503
        );
    });

    it("throws 502 AIServiceError when AI service returns malformed response", async () => {
        const mockHttpClient = {
            async post() {
                return { data: { success: true, matched_skills: "not-an-array" } };
            }
        };

        await assert.rejects(
            () =>
                aiService.analyzeResumeWithAI({
                    fileBuffer: Buffer.from("%PDF-1.4\n%test"),
                    originalname: "resume.pdf",
                    mimetype: "application/pdf",
                    jobDescription: "Python developer",
                    httpClient: mockHttpClient
                }),
            (err) => err.name === "AIServiceError" && err.statusCode === 502
        );
    });
});

describe("Analysis Routes (JWT, Upload, Persistence, Ownership)", () => {
    let server;
    let baseUrl;
    const originals = {};

    beforeEach(async () => {
        ({ server, baseUrl } = await startTestServer());
        originals.analyzeResumeWithAI = aiService.analyzeResumeWithAI;
        originals.create = Analysis.create;
        originals.find = Analysis.find;
        originals.countDocuments = Analysis.countDocuments;
        originals.findOne = Analysis.findOne;
        originals.findOneAndDelete = Analysis.findOneAndDelete;
    });

    afterEach(async () => {
        aiService.analyzeResumeWithAI = originals.analyzeResumeWithAI;
        Analysis.create = originals.create;
        Analysis.find = originals.find;
        Analysis.countDocuments = originals.countDocuments;
        Analysis.findOne = originals.findOne;
        Analysis.findOneAndDelete = originals.findOneAndDelete;
        await new Promise((resolve) => server.close(resolve));
    });

    it("rejects unauthenticated requests to all /api/analysis endpoints", async () => {
        const fakeId = new mongoose.Types.ObjectId().toString();
        const responses = await Promise.all([
            fetch(`${baseUrl}/api/analysis`, { method: "POST" }),
            fetch(`${baseUrl}/api/analysis`),
            fetch(`${baseUrl}/api/analysis/${fakeId}`),
            fetch(`${baseUrl}/api/analysis/${fakeId}`, { method: "DELETE" })
        ]);

        for (const res of responses) {
            assert.equal(res.status, 401);
        }
    });

    it("preserves /api/health endpoint", async () => {
        const res = await fetch(`${baseUrl}/api/health`);
        assert.equal(res.status, 200);
        const data = await res.json();
        assert.equal(data.success, true);
    });

    it("rejects non-PDF uploads and invalid PDF signatures", async () => {
        const token = makeAuthToken();

        const nonPdfForm = new FormData();
        nonPdfForm.append(
            "resume",
            new Blob(["plain text"], { type: "text/plain" }),
            "resume.txt"
        );
        nonPdfForm.append("jobDescription", "Python developer");

        const nonPdfRes = await fetch(`${baseUrl}/api/analysis`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: nonPdfForm
        });
        assert.equal(nonPdfRes.status, 400);

        const badSigForm = new FormData();
        badSigForm.append(
            "resume",
            new Blob(["NOT_A_PDF"], { type: "application/pdf" }),
            "fake.pdf"
        );
        badSigForm.append("jobDescription", "Python developer");

        const badSigRes = await fetch(`${baseUrl}/api/analysis`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: badSigForm
        });
        assert.equal(badSigRes.status, 400);
        const badSigJson = await badSigRes.json();
        assert.match(badSigJson.message, /signature/i);
    });

    it("rejects oversized PDF uploads (> 5 MB)", async () => {
        const token = makeAuthToken();
        const oversized = Buffer.concat([
            Buffer.from("%PDF-1.4\n"),
            Buffer.alloc(MAX_FILE_SIZE_BYTES + 10, 0x30)
        ]);
        const form = new FormData();
        form.append(
            "resume",
            new Blob([oversized], { type: "application/pdf" }),
            "huge.pdf"
        );
        form.append("jobDescription", "Python developer");

        const res = await fetch(`${baseUrl}/api/analysis`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: form
        });
        assert.equal(res.status, 400);
        const json = await res.json();
        assert.match(json.message, /5 MB/);
    });

    it("persists analysis for authenticated user on valid PDF and AI response", async () => {
        const userId = new mongoose.Types.ObjectId().toString();
        const token = makeAuthToken(userId);
        let savedPayload = null;

        aiService.analyzeResumeWithAI = async () => VALID_SAMPLE_AI_RESPONSE;
        Analysis.create = async (payload) => {
            savedPayload = payload;
            return { _id: new mongoose.Types.ObjectId(), ...payload };
        };

        const form = new FormData();
        form.append(
            "resume",
            new Blob(["%PDF-1.4\n%synthetic"], { type: "application/pdf" }),
            "resume.pdf"
        );
        form.append("jobTitle", "Backend Engineer");
        form.append("jobDescription", "Looking for Python, FastAPI, Docker, PostgreSQL.");

        const res = await fetch(`${baseUrl}/api/analysis`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: form
        });

        assert.equal(res.status, 201);
        const body = await res.json();
        assert.equal(body.success, true);
        assert.equal(savedPayload.userId, userId);
        assert.equal(savedPayload.jobTitle, "Backend Engineer");
        assert.equal(savedPayload.matchScore, 76.5);
        assert.equal(savedPayload.skillCoverage, 80.0);
        assert.equal(savedPayload.semanticSimilarity, 71.25);
        assert.deepEqual(savedPayload.matchedSkills, ["Python", "FastAPI", "Docker"]);
        assert.deepEqual(savedPayload.missingSkills, ["PostgreSQL"]);
    });

    it("returns 503 when AI service is unavailable during POST /api/analysis", async () => {
        const token = makeAuthToken();
        aiService.analyzeResumeWithAI = async () => {
            throw new aiService.AIServiceError(
                "AI analysis service is currently unavailable.",
                503
            );
        };

        const form = new FormData();
        form.append(
            "resume",
            new Blob(["%PDF-1.4\n%synthetic"], { type: "application/pdf" }),
            "resume.pdf"
        );
        form.append("jobDescription", "Python developer");

        const res = await fetch(`${baseUrl}/api/analysis`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: form
        });
        assert.equal(res.status, 503);
    });

    it("returns user-specific paginated history sorted newest first", async () => {
        const userId = new mongoose.Types.ObjectId().toString();
        const token = makeAuthToken(userId);
        let capturedFilter = null;
        let capturedSort = null;

        Analysis.find = (filter) => {
            capturedFilter = filter;
            return {
                sort(sortObj) {
                    capturedSort = sortObj;
                    return {
                        skip() {
                            return {
                                limit: async () => [{ _id: "a1", userId, jobTitle: "Role 1" }]
                            };
                        }
                    };
                }
            };
        };
        Analysis.countDocuments = async () => 1;

        const res = await fetch(`${baseUrl}/api/analysis?page=1&limit=5`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        assert.equal(res.status, 200);
        const body = await res.json();
        assert.deepEqual(capturedFilter, { userId });
        assert.deepEqual(capturedSort, { createdAt: -1 });
        assert.equal(body.data.analyses.length, 1);
        assert.equal(body.data.pagination.total, 1);
    });

    it("denies access (404) when reading or deleting another user's analysis", async () => {
        const userId = new mongoose.Types.ObjectId().toString();
        const otherAnalysisId = new mongoose.Types.ObjectId().toString();
        const token = makeAuthToken(userId);

        let readQuery = null;
        let deleteQuery = null;

        Analysis.findOne = async (query) => {
            readQuery = query;
            return null;
        };
        Analysis.findOneAndDelete = async (query) => {
            deleteQuery = query;
            return null;
        };

        const getRes = await fetch(`${baseUrl}/api/analysis/${otherAnalysisId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        assert.equal(getRes.status, 404);
        assert.deepEqual(readQuery, { _id: otherAnalysisId, userId });

        const delRes = await fetch(`${baseUrl}/api/analysis/${otherAnalysisId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` }
        });
        assert.equal(delRes.status, 404);
        assert.deepEqual(deleteQuery, { _id: otherAnalysisId, userId });
    });

    it("deletes analysis (200) when owned by authenticated user", async () => {
        const userId = new mongoose.Types.ObjectId().toString();
        const analysisId = new mongoose.Types.ObjectId().toString();
        const token = makeAuthToken(userId);

        Analysis.findOneAndDelete = async () => ({ _id: analysisId, userId });

        const delRes = await fetch(`${baseUrl}/api/analysis/${analysisId}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` }
        });
        assert.equal(delRes.status, 200);
        const body = await delRes.json();
        assert.equal(body.success, true);
    });

    it("rejects missing PDF, 0-byte PDF, empty job description, and invalid ObjectId", async () => {
        const token = makeAuthToken();

        const missingPdfForm = new FormData();
        missingPdfForm.append("jobDescription", "Python developer");
        const missingRes = await fetch(`${baseUrl}/api/analysis`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: missingPdfForm
        });
        assert.equal(missingRes.status, 400);

        const emptyPdfForm = new FormData();
        emptyPdfForm.append(
            "resume",
            new Blob([], { type: "application/pdf" }),
            "empty.pdf"
        );
        emptyPdfForm.append("jobDescription", "Python developer");
        const emptyPdfRes = await fetch(`${baseUrl}/api/analysis`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: emptyPdfForm
        });
        assert.equal(emptyPdfRes.status, 400);

        const emptyJdForm = new FormData();
        emptyJdForm.append(
            "resume",
            new Blob(["%PDF-1.4\n%test"], { type: "application/pdf" }),
            "resume.pdf"
        );
        emptyJdForm.append("jobDescription", "   ");
        const emptyJdRes = await fetch(`${baseUrl}/api/analysis`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: emptyJdForm
        });
        assert.equal(emptyJdRes.status, 400);

        const invalidIdGet = await fetch(`${baseUrl}/api/analysis/not-a-valid-object-id`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        assert.equal(invalidIdGet.status, 404);

        const invalidIdDel = await fetch(`${baseUrl}/api/analysis/not-a-valid-object-id`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` }
        });
        assert.equal(invalidIdDel.status, 404);
    });
});
