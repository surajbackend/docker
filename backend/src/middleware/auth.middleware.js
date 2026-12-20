const crypto = require("node:crypto");

module.exports = function authMiddleware(req, res, next) {
    const authorization = req.headers.authorization || "";
    const [scheme, token] = authorization.split(" ");

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({
            success: false,
            message: "Authentication token is required."
        });
    }

    try {
        const secret = process.env.JWT_SECRET;
        if (!secret || secret.length < 32) {
            throw new Error("JWT_SECRET is not configured correctly.");
        }

        const parts = token.split(".");
        if (parts.length !== 3) throw new Error("Invalid token.");

        const [headerPart, payloadPart, signaturePart] = parts;
        const header = JSON.parse(Buffer.from(headerPart, "base64url").toString("utf8"));
        if (header.alg !== "HS256" || header.typ !== "JWT") {
            throw new Error("Unsupported token.");
        }

        const expected = crypto.createHmac("sha256", secret)
            .update(`${headerPart}.${payloadPart}`)
            .digest();
        const actual = Buffer.from(signaturePart, "base64url");

        if (actual.length !== expected.length ||
            !crypto.timingSafeEqual(actual, expected)) {
            throw new Error("Invalid token signature.");
        }

        const payload = JSON.parse(Buffer.from(payloadPart, "base64url").toString("utf8"));
        const now = Math.floor(Date.now() / 1000);
        if (!payload.sub || !payload.exp || payload.exp <= now) {
            throw new Error("Token has expired or is invalid.");
        }

        req.user = { id: payload.sub };
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired authentication token."
        });
    }
};
