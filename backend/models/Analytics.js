
const mongoose = require("mongoose");

const analyticsSchema = new mongoose.Schema(
    {
        visitorId: {
            type: String,
            required: true
        },

        page: {
            type: String,
            required: true
        },

        referrer: {
            type: String,
            default: ""
        },

        viewedAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

const Analytics = mongoose.model("Analytics", analyticsSchema);

module.exports = Analytics;
