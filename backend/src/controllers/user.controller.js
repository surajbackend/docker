const userService = require("../services/user.service");

function normalizeEmail(email) {
    return typeof email === "string" ? email.trim().toLowerCase() : "";
}

exports.register = async (req, res, next) => {
    try {
        const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
        const email = normalizeEmail(req.body.email);
        const password = req.body.password;

        if (!name || name.length > 120) {
            return res.status(400).json({
                success: false,
                message: "Name is required and must be 120 characters or fewer."
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address."
            });
        }

        if (typeof password !== "string" || password.length < 8 || password.length > 128) {
            return res.status(400).json({
                success: false,
                message: "Password must be between 8 and 128 characters."
            });
        }

        const result = await userService.register({ name, email, password });
        return res.status(201).json({
            success: true,
            message: "Registration successful.",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

exports.login = async (req, res, next) => {
    try {
        const email = normalizeEmail(req.body.email);
        const password = req.body.password;

        if (!email || typeof password !== "string" || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const result = await userService.login({ email, password });
        return res.status(200).json({
            success: true,
            message: "Login successful.",
            data: result
        });
    } catch (error) {
        next(error);
    }
};

exports.profile = async (req, res, next) => {
    try {
        const user = await userService.getProfile(req.user.id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            data: { user }
        });
    } catch (error) {
        next(error);
    }
};
