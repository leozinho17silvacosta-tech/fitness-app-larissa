const { Router } = require("express");
const { searchExercise } = require("../controllers/exerciseController");

const router = Router();

router.get("/search", searchExercise);

module.exports = router;
