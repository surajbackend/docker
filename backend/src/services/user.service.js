const crypto = require("node:crypto");
const userModel = require("../models/user.model");

function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("hex");
    const hash = crypto.scryptSync(password, salt, 64).toString("hex");
    return `scrypt$${salt}$${hash}`;
}

function verifyPassword(password, storedHash) {
    const [algorithm, salt, expectedHex] = String(storedHash).split("$");
    if (algorithm !== "scrypt" || !salt || !expectedHex) return false;

    const expected = Buffer.from(expectedHex, "hex");
    const actual = crypto.scryptSync(password, salt, expected.length);
    return expected.length === actual.length &&
        crypto.timingSafeEqual(expected, actual);
}

function createToken(userId) {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
        throw new Error("JWT_SECRET must be set to a random value of at least 32 characters.");
    }

    const encode = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");
    const header = encode({ alg: "HS256", typ: "JWT" });
    const now = Math.floor(Date.now() / 1000);
    const payload = encode({ sub: String(userId), iat: now, exp: now + 60 * 60 * 24 });
    const unsignedToken = `${header}.${payload}`;
    const signature = crypto
        .createHmac("sha256", secret)
        .update(unsignedToken)
        .digest("base64url");

    return `${unsignedToken}.${signature}`;
}

async function register({ name, email, password }) {
    const existingUser = await userModel.findByEmail(email);
    if (existingUser) {
        const error = new Error("An account with this email already exists.");
        error.statusCode = 409;
        throw error;
    }

    const passwordHash = hashPassword(password);

    try {
        const user = await userModel.createUser({ name, email, passwordHash });
        return { user, token: createToken(user.id) };
    } catch (error) {
        // Handles concurrent registrations that race on the unique email index.
        if (error.code === "23505") {
            const conflict = new Error("An account with this email already exists.");
            conflict.statusCode = 409;
            throw conflict;
        }
        throw error;
    }
}

async function login({ email, password }) {
    const user = await userModel.findByEmail(email);
    if (!user || !verifyPassword(password, user.password_hash)) {
        const error = new Error("Invalid email or password.");
        error.statusCode = 401;
        throw error;
    }

    const { password_hash, ...safeUser } = user;
    return { user: safeUser, token: createToken(user.id) };
}

async function getProfile(userId) {
    return userModel.findPublicById(userId);
}

module.exports = { register, login, getProfile };
