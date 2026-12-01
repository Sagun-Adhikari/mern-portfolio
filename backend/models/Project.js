
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        category: {
            type: String,
            required: true,
            enum: ["Web", "AI"]
        },

        technologies: {
            type: [String],
            required: true
        },

        image: {
            type: String,
            default: ""
        },

        githubUrl: {
            type: String,
            default: ""
        },

        liveUrl: {
            type: String,
            default: ""
        },

        featured: {
            type: Boolean,
            default: false
        },

        order: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

const Project = mongoose.model("Project", projectSchema);

module.exports = Project;
