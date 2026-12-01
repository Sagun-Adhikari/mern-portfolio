
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Admin = require("../models/Admin");
const Portfolio = require("../models/Portfolio");
const Project = require("../models/Project");

const router = express.Router();

// Admin login
router.post("/login", async function (req, res) {
    try {
        const { email, password } = req.body;

        const admin = await Admin.findOne({
            email: email.toLowerCase().trim()
        });

        if (!admin) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: admin._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(200).json({
            message: "Login successful",
            token: token,
            admin: {
                id: admin._id,
                username: admin.username,
                email: admin.email
            }
        });

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Protect admin routes
function protectAdmin(req, res, next) {
    const authorization = req.headers.authorization;

    if (!authorization || !authorization.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Please login first"
        });
    }

    const token = authorization.split(" ")[1];

    try {
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.adminId = decoded.id;
        next();

    } catch (error) {
        res.status(401).json({
            message: "Invalid or expired token"
        });
    }
}

// Get logged-in admin
router.get("/me", protectAdmin, async function (req, res) {
    try {
        const admin = await Admin.findById(req.adminId)
            .select("-password");

        if (!admin) {
            return res.status(404).json({
                message: "Admin not found"
            });
        }

        res.status(200).json(admin);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get portfolio content
router.get("/portfolio", async function (req, res) {
    try {
        const portfolio = await Portfolio.findOne();
        res.status(200).json(portfolio);

    } catch (error) {
        res.status(500).json({
            message: "Failed to get portfolio content"
        });
    }
});

// Update portfolio content
router.put("/portfolio", protectAdmin, async function (req, res) {
    try {
        let portfolio = await Portfolio.findOne();

        if (!portfolio) {
            portfolio = new Portfolio(req.body);
        } else {
            Object.assign(portfolio, req.body);
        }

        await portfolio.save();

        res.status(200).json({
            message: "Portfolio updated successfully",
            portfolio: portfolio
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to update portfolio",
            error: error.message
        });
    }
});

// ===============================
// PROJECT MANAGEMENT
// ===============================

// Get all projects (admin)
router.get("/projects", protectAdmin, async function (req, res) {
    try {
        const projects = await Project.find().sort({
            order: 1,
            createdAt: -1
        });

        res.status(200).json(projects);

    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add new project
router.post("/projects", protectAdmin, async function (req, res) {
    try {
        const project = new Project({
            title: req.body.title,
            description: req.body.description,
            category: req.body.category,
            technologies: req.body.technologies,
            image: req.body.image,
            githubUrl: req.body.githubUrl,
            liveUrl: req.body.liveUrl,
            featured: req.body.featured,
            order: req.body.order
        });

        await project.save();

        res.status(201).json({
            message: "Project added successfully",
            project: project
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to add project",
            error: error.message
        });
    }
});

// Update project
router.put("/projects/:id", protectAdmin, async function (req, res) {
    try {
        const updates = {
            title: req.body.title,
            description: req.body.description,
            category: req.body.category,
            technologies: req.body.technologies,
            image: req.body.image,
            githubUrl: req.body.githubUrl,
            liveUrl: req.body.liveUrl,
            featured: req.body.featured,
            order: req.body.order
        };

        Object.keys(updates).forEach(function (key) {
            if (updates[key] === undefined) {
                delete updates[key];
            }
        });

        const project = await Project.findByIdAndUpdate(
            req.params.id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.status(200).json({
            message: "Project updated successfully",
            project: project
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to update project",
            error: error.message
        });
    }
});

// Delete project
router.delete("/projects/:id", protectAdmin, async function (req, res) {
    try {
        const project = await Project.findByIdAndDelete(req.params.id);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.status(200).json({
            message: "Project deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: "Failed to delete project",
            error: error.message
        });
    }
});

module.exports = {
    router,
    protectAdmin
};
