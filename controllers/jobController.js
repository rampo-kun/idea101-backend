const Job = require("../models/Job");
const User = require("../models/User");

// @desc    Create a new job listing
// @route   POST /api/jobs
// @access  Private (Company only)
const createJob = async (req, res) => {
  try {
    const { title, description, category, budget } = req.body;

    const job = await Job.create({
      companyId: req.user._id, // Pulled from the token via the protect middleware
      title,
      description,
      category,
      budget,
    });

    res.status(201).json(job);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get all open jobs
// @route   GET /api/jobs
// @access  Private
const getJobs = async (req, res) => {
  try {
    // Strictly filter out any jobs that are 'closed'
    const jobs = await Job.find({ status: "open" })
      .populate("companyId", "companyName email")
      .sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Apply for a job (Influencer accepts the offering)
// @route   POST /api/jobs/:id/apply
// @access  Private (Influencer only)
const applyForJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    // Check if the influencer has already applied
    const alreadyApplied = job.applications.find(
      (app) => app.influencerId.toString() === req.user._id.toString(),
    );

    if (alreadyApplied) {
      return res
        .status(400)
        .json({ message: "You have already applied for this job" });
    }

    // Add the influencer's application
    job.applications.push({ influencerId: req.user._id });
    await job.save();

    res
      .status(200)
      .json({ message: "Application submitted successfully", job });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const getMyJobs = async (req, res) => {
  try {
    let jobs;
    if (req.user.role === "company") {
      jobs = await Job.find({ companyId: req.user._id })
        // Added rating and categories to the populated data
        .populate("applications.influencerId", "name email rating categories")
        .sort({ createdAt: -1 });
    } else {
      jobs = await Job.find({ "applications.influencerId": req.user._id })
        .populate("companyId", "name companyName email")
        .sort({ createdAt: -1 });
    }
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Influencer marks job as done from their side
// @route   PUT /api/jobs/:jobId/influencer-complete
const markInfluencerDone = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    const application = job.applications.find(
      (app) => app.influencerId.toString() === req.user._id.toString(),
    );

    if (application) {
      application.status = "influencer_completed";
      await job.save();
      res.json(job);
    } else {
      res.status(404).json({ message: "Application not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Company marks job as fully completed
// @route   PUT /api/jobs/:jobId/company-complete/:influencerId
const markCompanyCompleted = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);

    // Verify the company owns this job
    if (job.companyId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const application = job.applications.find(
      (app) => app.influencerId.toString() === req.params.influencerId,
    );

    if (application) {
      application.status = "completed";
      await job.save();
      res.json(job);
    } else {
      res.status(404).json({ message: "Application not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

const closeJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);

    if (!job) return res.status(404).json({ message: "Job not found" });

    // Verify the logged-in user owns this job
    if (job.companyId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    job.status = "closed";
    await job.save();

    res.json(job);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

const hireInfluencer = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);

    // Verify the company owns this job
    if (job.companyId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const application = job.applications.find(
      (app) => app.influencerId.toString() === req.params.influencerId,
    );

    if (application) {
      application.status = "hired"; // Transition to hired
      await job.save();
      res.json(job);
    } else {
      res.status(404).json({ message: "Application not found" });
    }
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
};

// @desc    Company rates the influencer after completion
// @route   PUT /api/jobs/:jobId/rate/:influencerId
const rateInfluencer = async (req, res) => {
  try {
    const { score } = req.body; // Expecting a number 1-5

    const job = await Job.findById(req.params.jobId);

    // Verify the company owns this job
    if (job.companyId.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: "Not authorized" });
    }

    const application = job.applications.find(
      (app) => app.influencerId.toString() === req.params.influencerId,
    );

    if (!application)
      return res.status(404).json({ message: "Application not found" });
    if (application.status !== "completed")
      return res
        .status(400)
        .json({ message: "Campaign must be completed first" });
    if (application.ratingGiven > 0)
      return res
        .status(400)
        .json({ message: "Influencer already rated for this campaign" });

    // 1. Save the rating on the Job application
    application.ratingGiven = Number(score);
    await job.save();

    // 2. Update the Influencer's global rating
    const influencer = await User.findById(req.params.influencerId);

    const currentTotal = influencer.rating.totalReviews || 0;
    const currentAverage = influencer.rating.averageScore || 0;

    // Calculate new average
    const newAverage =
      (currentAverage * currentTotal + Number(score)) / (currentTotal + 1);

    influencer.rating.averageScore = newAverage;
    influencer.rating.totalReviews = currentTotal + 1;
    await influencer.save();

    res.json(job);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Don't forget to export it!
module.exports = {
  createJob,
  getJobs,
  applyForJob,
  getMyJobs,
  markInfluencerDone,
  markCompanyCompleted,
  closeJob,
  hireInfluencer,
  rateInfluencer,
};
