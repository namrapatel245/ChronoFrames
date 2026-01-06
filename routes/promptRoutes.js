const express = require("express");
const multer = require("multer");
const fs = require("fs");
const cloudinary = require("../config/cloudinary");
const Prompt = require("../models/Prompt");
const auth = require("../middleware/auth");

const router = express.Router();

/* =========================
   📦 MULTER (TEMP STORAGE)
   ========================= */
const upload = multer({ dest: "uploads/" });

/* =========================
   🔐 ADMIN: UPLOAD PROMPT
   ========================= */
router.post(
    "/upload",
    auth,
    upload.fields([
        { name: "beforeImage", maxCount: 1 },
        { name: "afterImage", maxCount: 1 }
    ]),
    async (req, res) => {
        try {
            if (!req.files?.beforeImage || !req.files?.afterImage) {
                return res.status(400).json({ message: "Images are required" });
            }

            const beforePath = req.files.beforeImage[0].path;
            const afterPath = req.files.afterImage[0].path;

            const beforeUpload = await cloudinary.uploader.upload(beforePath, {
                folder: "chronoframes/before"
            });

            const afterUpload = await cloudinary.uploader.upload(afterPath, {
                folder: "chronoframes/after"
            });

            fs.unlink(beforePath, () => { });
            fs.unlink(afterPath, () => { });

            const prompt = await Prompt.create({
                beforeImage: beforeUpload.secure_url,
                afterImage: afterUpload.secure_url,
                prompt: req.body.prompt,
                category: req.body.category,
                tags: req.body.tags ? req.body.tags.split(",") : [],
                modelUsed: req.body.modelUsed
            });

            res.status(201).json(prompt);
        } catch (err) {
            console.error(err);
            res.status(500).json({ error: "Upload failed" });
        }
    }
);

/* =========================
   📥 PUBLIC: GET ALL PROMPTS
   ========================= */
router.get("/", async (req, res) => {
    try {
        const prompts = await Prompt.find().sort({ createdAt: -1 });
        res.json(prompts);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch prompts" });
    }
});

/* =========================
   👁️ PUBLIC: GET ONE + VIEW
   ========================= */
router.get("/:id", async (req, res) => {
    try {
        const prompt = await Prompt.findByIdAndUpdate(
            req.params.id,
            { $inc: { views: 1 } },
            { new: true }
        );

        if (!prompt) {
            return res.status(404).json({ message: "Prompt not found" });
        }

        res.json(prompt);
    } catch (err) {
        res.status(500).json({ error: "Invalid ID" });
    }
});

/* =========================
   ❤️ PUBLIC: LIKE PROMPT
   ========================= */
router.post("/:id/like", async (req, res) => {
    try {
        const prompt = await Prompt.findByIdAndUpdate(
            req.params.id,
            { $inc: { likes: 1 } },
            { new: true }
        );

        if (!prompt) {
            return res.status(404).json({ message: "Prompt not found" });
        }

        res.json(prompt);
    } catch (err) {
        res.status(500).json({ error: "Failed to like prompt" });
    }
});

/* =========================
   ✏️ ADMIN: UPDATE PROMPT
   ========================= */
router.put("/:id", auth, async (req, res) => {
    try {
        const updated = await Prompt.findByIdAndUpdate(
            req.params.id,
            {
                prompt: req.body.prompt,
                category: req.body.category,
                tags: req.body.tags,
                modelUsed: req.body.modelUsed
            },
            { new: true }
        );

        if (!updated) {
            return res.status(404).json({ message: "Prompt not found" });
        }

        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: "Update failed" });
    }
});

/* =========================
   🗑️ ADMIN: DELETE PROMPT
   ========================= */
router.delete("/:id", auth, async (req, res) => {
    try {
        const deleted = await Prompt.findByIdAndDelete(req.params.id);

        if (!deleted) {
            return res.status(404).json({ message: "Prompt not found" });
        }

        res.json({ message: "Prompt deleted successfully" });
    } catch (err) {
        res.status(500).json({ error: "Delete failed" });
    }
});

module.exports = router;
