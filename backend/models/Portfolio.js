
const mongoose = require("mongoose");

const portfolioSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            default: "Sagun Adhikari"
        },

        title: {
            type: String,
            default: "Python Developer / Software Engineer"
        },

        tagline: {
            type: String,
            default: ""
        },

        profileImage: {
            type: String,
            default: ""
        },

        about: {
            type: String,
            default: ""
        },

        email: {
            type: String,
            default: ""
        },

        phone: {
            type: String,
            default: ""
        },

        location: {
            type: String,
            default: "Nepal"
        },

        github: {
            type: String,
            default: ""
        },

        linkedin: {
            type: String,
            default: ""
        },

        resume: {
            type: String,
            default: ""
        },

        skills: [
            {
                name: String,
                category: String,
                level: String
            }
        ],

        education: [
            {
                degree: String,
                institution: String,
                year: String,
                description: String
            }
        ],

        experience: [
            {
                position: String,
                company: String,
                duration: String,
                description: String
            }
        ]
    },
    {
        timestamps: true
    }
);

const Portfolio = mongoose.model("Portfolio", portfolioSchema);

module.exports = Portfolio;
