const express = require("express");
const router = express.Router();
const {
  createJob,
  getJobs,
  applyForJob,
  getMyJobs,
  markInfluencerDone,
  markCompanyCompleted,
  closeJob,
  hireInfluencer,
  rateInfluencer,
} = require("../controllers/jobController");
const { protect, authorize } = require("../middleware/authMiddleware");

router.get("/", protect, getJobs);
router.get("/my-jobs", protect, getMyJobs); // New route for the profile/dashboard
router.post("/", protect, authorize("company"), createJob);
router.post("/:id/apply", protect, authorize("influencer"), applyForJob);
router.put(
  "/:jobId/influencer-complete",
  protect,
  authorize("influencer"),
  markInfluencerDone,
);
router.put(
  "/:jobId/company-complete/:influencerId",
  protect,
  authorize("company"),
  markCompanyCompleted,
);

router.put("/:jobId/close", protect, authorize("company"), closeJob);
router.put(
  "/:jobId/hire/:influencerId",
  protect,
  authorize("company"),
  hireInfluencer,
);
router.put(
  "/:jobId/rate/:influencerId",
  protect,
  authorize("company"),
  rateInfluencer,
);

module.exports = router;
