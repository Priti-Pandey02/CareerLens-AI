const { describe, it, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");

process.env.JWT_SECRET = process.env.JWT_SECRET || "test_jwt_secret_for_unit_tests";

const app = require("../src/app");
const User = require("../src/models/User");

function startTestServer() {
    return new Promise((resolve) => {
        const server = http.createServer(app);
        server.listen(0, "127.0.0.1", () => {
            const { port } = server.address();
            resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
        });
    });
}

describe("Authentication Routes (/api/auth)", () => {
    let server;
    let baseUrl;
    const originals = {};

    beforeEach(async () => {
        ({ server, baseUrl } = await startTestServer());
        originals.findOne = User.findOne;
        originals.create = User.create;
        originals.findById = User.findById;
    });

    afterEach(async () => {
        User.findOne = originals.findOne;
        User.create = originals.create;
        User.findById = originals.findById;
        await new Promise((resolve) => server.close(resolve));
    });

    it("registers a new user and excludes passwordHash from response", async () => {
        User.findOne = async () => null;
        User.create = async ({ name, email, passwordHash }) => ({
            _id: new mongoose.Types.ObjectId(),
            name,
            email,
            passwordHash,
            createdAt: new Date()
        });

        const res = await fetch(`${baseUrl}/api/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Test User",
                email: "TestUser@Example.com",
                password: "Password123"
            })
        });

        assert.equal(res.status, 201);
        const body = await res.json();
        assert.equal(body.success, true);
        assert.equal(body.data.user.email, "testuser@example.com");
        assert.equal(body.data.user.passwordHash, undefined);
    });

    it("rejects duplicate email registration with 409", async () => {
        User.findOne = async () => ({ _id: new mongoose.Types.ObjectId() });

        const res = await fetch(`${baseUrl}/api/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Test User",
                email: "existing@example.com",
                password: "Password123"
            })
        });

        assert.equal(res.status, 409);
    });

    it("rejects invalid email and short password on registration", async () => {
        const badEmailRes = await fetch(`${baseUrl}/api/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Test User",
                email: "not-an-email",
                password: "Password123"
            })
        });
        assert.equal(badEmailRes.status, 400);

        const shortPassRes = await fetch(`${baseUrl}/api/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Test User",
                email: "valid@example.com",
                password: "short"
            })
        });
        assert.equal(shortPassRes.status, 400);
    });

    it("logs in successfully with valid credentials and returns JWT", async () => {
        const passwordHash = await bcrypt.hash("Password123", 4);
        const userId = new mongoose.Types.ObjectId();

        User.findOne = () => ({
            select: async () => ({
                _id: userId,
                name: "Test User",
                email: "test@example.com",
                passwordHash,
                createdAt: new Date()
            })
        });

        const res = await fetch(`${baseUrl}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: "test@example.com",
                password: "Password123"
            })
        });

        assert.equal(res.status, 200);
        const body = await res.json();
        assert.equal(body.success, true);
        assert.ok(body.data.token);
        assert.equal(body.data.user.passwordHash, undefined);
    });

    it("rejects incorrect password with generic 401 message", async () => {
        const passwordHash = await bcrypt.hash("CorrectPassword123", 4);
        User.findOne = () => ({
            select: async () => ({
                _id: new mongoose.Types.ObjectId(),
                name: "Test User",
                email: "test@example.com",
                passwordHash,
                createdAt: new Date()
            })
        });

        const res = await fetch(`${baseUrl}/api/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                email: "test@example.com",
                password: "WrongPassword123"
            })
        });

        assert.equal(res.status, 401);
        const body = await res.json();
        assert.equal(body.message, "Invalid email or password.");
    });

    it("rejects missing, invalid, and expired JWT on GET /api/auth/me", async () => {
        const missingRes = await fetch(`${baseUrl}/api/auth/me`);
        assert.equal(missingRes.status, 401);

        const invalidRes = await fetch(`${baseUrl}/api/auth/me`, {
            headers: { Authorization: "Bearer invalid.token.here" }
        });
        assert.equal(invalidRes.status, 401);

        const expiredToken = jwt.sign(
            { userId: new mongoose.Types.ObjectId().toString() },
            process.env.JWT_SECRET,
            { expiresIn: -10 }
        );
        const expiredRes = await fetch(`${baseUrl}/api/auth/me`, {
            headers: { Authorization: `Bearer ${expiredToken}` }
        });
        assert.equal(expiredRes.status, 401);
        const expiredBody = await expiredRes.json();
        assert.match(expiredBody.message, /expired/i);
    });

    it("returns safe user profile on GET /api/auth/me with valid JWT", async () => {
        const userId = new mongoose.Types.ObjectId();
        const token = jwt.sign(
            { userId: userId.toString() },
            process.env.JWT_SECRET,
            { expiresIn: "1h" }
        );

        User.findById = async () => ({
            _id: userId,
            name: "Test User",
            email: "test@example.com",
            createdAt: new Date()
        });

        const res = await fetch(`${baseUrl}/api/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        assert.equal(res.status, 200);
        const body = await res.json();
        assert.equal(body.success, true);
        assert.equal(body.data.user.email, "test@example.com");
        assert.equal(body.data.user.passwordHash, undefined);
    });
});
