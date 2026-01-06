const mongoose = require("mongoose");

const promptSchema = new mongoose.Schema(
    {
        beforeImage: {
            type: String,
            required: true
        },
        afterImage: {
            type: String,
            required: true
        },
        prompt: {
            type: String,
            required: true
        },
        category: {
            type: String,
            required: true,
            index: true // 🔍 faster category filtering
        },
        tags: {
            type: [String],
            default: []
        },
        modelUsed: {
            type: String,
            default: ""
        },

        /* 📊 ANALYTICS */
        views: {
            type: Number,
            default: 0
        },
        likes: {
            type: Number,
            default: 0
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Prompt", promptSchema);
