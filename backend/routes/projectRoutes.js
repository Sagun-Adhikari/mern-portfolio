
const express = require("express");

const Project = require("../models/Project");
const { protectAdmin } = require("./adminRoutes");

const router = express.Router();

// Get all projects (public)
router.get("/", async function (req, res) {
    try {
        const projects = await Project.find()
            .sort({ order: 1, createdAt: -1 });

        res.status(200).json(projects);
    } catch (error) {
        res.status(500).json({
            message: "Failed to get projects",
            error: error.message
        });
    }
});

// Get single project (public)
router.get("/:id", async function (req, res) {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.status(200).json(project);
    } catch (error) {
        res.status(500).json({
            message: "Failed to get project",
            error: error.message
        });
    }
});

// Add project (admin only)
router.post("/", protectAdmin, async function (req, res) {
    try {
        const project = new Project(req.body);

        await project.save();

        res.status(201).json({
            message: "Project created successfully",
            project: project
        });
    } catch (error) {
        res.status(400).json({
            message: "Failed to create project",
            error: error.message
        });
    }
});

// Update project (admin only)
router.put("/:id", protectAdmin, async function (req, res) {
    try {
        const project = await Project.findByIdAndUpdate(
            req.params.id,
            req.body,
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

// Delete project (admin only)
router.delete("/:id", protectAdmin, async function (req, res) {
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
        res.status(500).json({
            message: "Failed to delete project",
            error: error.message
        });
    }
});

module.exports = router;
