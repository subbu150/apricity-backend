const express = require("express");
const router = express.Router();
const upload = require("../config/multer");
const cloudinary = require("../config/cloudinary");
const Santa = require("../models/Santa");

// Admin middleware
const isAdmin = (req, res, next) => {
  const token = req.cookies.adminToken;
  if (token === "apricity_vault_access_2025") return next();
  return res.status(403).json({ error: "Unauthorized access." });
};

// 1️⃣ REGISTER ROUTE (Upload to Cloudinary)
router.post("/register", upload.single("santaPic"), async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ error: "Portrait missing." });

    const newSanta = new Santa({
      santaName: req.body.santaName,
      collegeName: req.body.collegeName,
      phone_number: req.body.phone_number,
      instagram_id: req.body.instagram_id,
      santaPic: req.file.path,          // ✅ Cloudinary URL
      santaPicId: req.file.filename,    // ✅ Cloudinary public_id
    });

    await newSanta.save();
    res.status(201).json(newSanta);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 2️⃣ GET ALL
router.get("/all", async (req, res) => {
  try {
    const santas = await Santa.find().sort({ createdAt: -1 });
    res.json(santas);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 3️⃣ DELETE (Cloudinary + DB)
router.delete("/:id", isAdmin, async (req, res) => {
  try {
    const santa = await Santa.findById(req.params.id);
    if (!santa) {
      return res.status(404).json({ message: "Record not found" });
    }

    // ✅ ONLY delete from Cloudinary if public_id exists
    if (santa.santaPicId) {
      await cloudinary.uploader.destroy(santa.santaPicId);
      console.log("✅ Image deleted from Cloudinary");
    } else {
      console.log("⚠️ Old record: No Cloudinary image to delete");
    }

    await Santa.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted successfully" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


module.exports = router;
