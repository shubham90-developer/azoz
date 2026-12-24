import { Router, type RequestHandler } from "express";
import rateLimit from "express-rate-limit";
import multer from "multer";
import { requireAdmin } from "../../middlewares/auth";
import {
  deleteApplication,
  downloadResume,
  getApplicationById,
  getApplications,
  submitApplication,
  updateApplicationStatus,
} from "./controller";
import { MAX_RESUME_BYTES, supportedResumeFile } from "./validation";

const router = Router();

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: "error",
    message: "Too many application attempts. Please try again later.",
  },
});

// Independent of the existing image/video upload; its behavior is unchanged.
const uploadResume = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_RESUME_BYTES,
    files: 1,
    fields: 6,
    parts: 8,
    fieldSize: 16 * 1024,
    fieldNameSize: 64,
  },
  fileFilter: (_req, file, callback) => {
    if (!supportedResumeFile(file.originalname, file.mimetype)) {
      return callback(new Error("INVALID_RESUME_FORMAT"));
    }
    callback(null, true);
  },
}).single("resume");

const parseResume: RequestHandler = (req, res, next) => {
  if (!req.is("multipart/form-data")) {
    res
      .status(415)
      .json({ status: "error", message: "Use multipart/form-data." });
    return;
  }

  uploadResume(req, res, (error: unknown) => {
    if (error instanceof multer.MulterError) {
      const tooLarge = error.code === "LIMIT_FILE_SIZE";
      res.status(tooLarge ? 413 : 400).json({
        status: "error",
        message: tooLarge
          ? "Resume must be 5 MB or smaller."
          : "Invalid application upload.",
      });
      return;
    }
    if (error) {
      res.status(400).json({
        status: "error",
        message: "Upload a PDF, DOC or DOCX resume.",
      });
      return;
    }
    next();
  });
};

// POST /v1/api/career-applications — public application form.
router.post("/", limiter, parseResume, submitApplication);

// Everything below this line requires an authenticated admin.
router.use((_req, res, next) => {
  res.setHeader("Cache-Control", "private, no-store");
  next();
});
router.use(requireAdmin);
router.get("/", getApplications);
router.get("/:id/resume", downloadResume);
router.get("/:id", getApplicationById);
router.patch("/:id/status", updateApplicationStatus);
router.delete("/:id", deleteApplication);

export const careerApplicationsRouter = router;
