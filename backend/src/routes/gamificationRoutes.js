const express = require("express");
const router = express.Router();
const {
  getStudentGamification,
  claimAchievement,
} = require("../controllers/gamificationController");
const { verifyToken } = require("../middlewares/authMiddleware");

router.get("/:student_id", verifyToken, getStudentGamification);
router.post("/claim", verifyToken, claimAchievement);

module.exports = router;
