
const express = require("express");

const Analytics = require("../models/Analytics");
const { protectAdmin } = require("./adminRoutes");

const router = express.Router();

// Save a page view (public)
router.post("/track", async function (req, res) {
    try {
        const { visitorId, page, referrer } = req.body;

        if (!visitorId || !page) {
            return res.status(400).json({
                message: "Visitor ID and page are required"
            });
        }

        await Analytics.create({
            visitorId: visitorId,
            page: page,
            referrer: referrer || ""
        });

        res.status(201).json({
            message: "Page view recorded"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to record page view"
        });
    }
});

// Get analytics overview (admin only)
router.get("/", protectAdmin, async function (req, res) {
    try {
        const totalViews = await Analytics.countDocuments();

        const uniqueVisitors = await Analytics.distinct("visitorId");

        const popularPages = await Analytics.aggregate([
            {
                $group: {
                    _id: "$page",
                    views: { $sum: 1 }
                }
            },
            {
                $sort: { views: -1 }
            },
            {
                $limit: 10
            }
        ]);

        const recentVisits = await Analytics.find()
            .sort({ viewedAt: -1 })
            .limit(20)
            .select("visitorId page referrer viewedAt");

        res.status(200).json({
            totalViews: totalViews,
            uniqueVisitors: uniqueVisitors.length,
            popularPages: popularPages,
            recentVisits: recentVisits
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to get analytics"
        });
    }
});

// Clear analytics (admin only)
router.delete("/", protectAdmin, async function (req, res) {
    try {
        await Analytics.deleteMany();

        res.status(200).json({
            message: "Analytics cleared successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to clear analytics"
        });
    }
});

module.exports = router;
