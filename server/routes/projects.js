import express from "express";
import mongoose from "mongoose";
import upload from "../config/multer-config.js";
import project from "../models/project_model.js";
const router = express.Router();

// Handle multer errors
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "File too large. Maximum size is 50MB.",
      });
    }
  }
  next(err);
};

router.get("/", async (req, res) => {
  const projects = await project.find().sort({ createdAt: -1 });
  const projectsWithImages = projects.map((project) => {
    const projectObj = project.toObject();

    if (project.image && Buffer.isBuffer(project.image)) {
      projectObj.image = `data:image/jpeg;base64,${project.image.toString(
        "base64"
      )}`;
    } else {
      projectObj.image = null;
    }

    return projectObj;
  });

  res.json(projectsWithImages);
});

router.post(
  "/create",
  upload.single("image"),
  handleMulterError,
  async (req, res) => {
    try {
      let { title, category, description, technologies, links } = req.body;

      // Add file validation
      if (!req.file) {
        return res
          .status(400)
          .json({ success: false, message: "No image file provided" });
      }

      // Validate file size
      if (req.file.size > 10 * 1024 * 1024) {
        // 10MB max
        return res.status(400).json({
          success: false,
          message: "File size too large. Maximum 10MB allowed.",
        });
      }

      // Validate file type
      const allowedMimeTypes = [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
      ];
      if (!allowedMimeTypes.includes(req.file.mimetype)) {
        return res.status(400).json({
          success: false,
          message:
            "Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.",
        });
      }

      technologies = JSON.parse(technologies);
      links = JSON.parse(links);
      const imageBuffer = req.file.buffer;

      const CreateProject = await project.create({
        title,
        category,
        description,
        technologies,
        links,
        image: imageBuffer, // Changed from imageUrl to match your schema
      });

      res.status(201).json({ success: true, CreateProject });
    } catch (err) {
      console.error("Error creating project:", err.message);

      if (err instanceof SyntaxError) {
        return res.status(400).json({
          success: false,
          message: "Invalid JSON in technologies or links",
        });
      }

      res.status(500).json({ success: false, message: "Server error" });
    }
  }
);

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private
router.get("/:id", async (req, res) => {
  try {
    // Validate ID format
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID format",
      });
    }

    const projects = await project.findById(req.params.id);

    if (!projects) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    const projectObj = projects.toObject();

    // Handle image conversion safely
    if (projectObj.image && Buffer.isBuffer(projectObj.image)) {
      projectObj.image = projectObj.image.toString("base64");
    } else {
      projectObj.image = null;
    }

    res.status(200).json({
      success: true,
      project: projectObj,
    });
  } catch (err) {
    console.error("Error fetching project:", err);
    res.status(500).json({
      success: false,
      message: "Server error while fetching project",
    });
  }
});

router.put(
  "/:id",
  upload.single("image"),
  handleMulterError,
  async (req, res) => {
    try {
      // Validate ID format
      if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({
          success: false,
          message: "Invalid project ID format",
        });
      }

      let { title, category, description, technologies, links } = req.body;

      // Check if project exists
      const existingProject = await project.findById(req.params.id);
      if (!existingProject) {
        return res.status(404).json({
          success: false,
          message: "Project not found",
        });
      }

      // Parse JSON fields
      try {
        technologies = technologies
          ? JSON.parse(technologies)
          : existingProject.technologies;
        links = links ? JSON.parse(links) : existingProject.links;
      } catch (parseError) {
        return res.status(400).json({
          success: false,
          message: "Invalid JSON in technologies or links field",
        });
      }

      // Prepare update data
      const updateData = {
        title: title ? title.trim() : existingProject.title,
        category: category ? category.trim() : existingProject.category,
        description: description
          ? description.trim()
          : existingProject.description,
        technologies,
        links,
      };

      // Add image if new one was uploaded
      if (req.file) {
        // Validate file type
        const allowedMimeTypes = [
          "image/jpeg",
          "image/png",
          "image/gif",
          "image/webp",
        ];
        if (!allowedMimeTypes.includes(req.file.mimetype)) {
          return res.status(400).json({
            success: false,
            message:
              "Invalid file type. Only JPEG, PNG, GIF, and WebP are allowed.",
          });
        }
        updateData.image = req.file.buffer;
      }

      const updatedProject = await project.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true, runValidators: true }
      );

      const projectObj = updatedProject.toObject();
      if (projectObj.image) {
        projectObj.image = projectObj.image.toString("base64");
      }

      res.status(200).json({
        success: true,
        message: "Project updated successfully",
        project: projectObj,
      });
    } catch (err) {
      console.error("Error updating project:", err);

      if (err.name === "ValidationError") {
        const errors = Object.values(err.errors).map((e) => e.message);
        return res.status(400).json({
          success: false,
          message: "Validation error",
          errors: errors,
        });
      }

      res.status(500).json({
        success: false,
        message: "Server error while updating project",
      });
    }
  }
);

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private
router.delete("/:id", async (req, res) => {
  try {
    // Validate ID format
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid project ID format",
      });
    }

    const deletedProject = await project.findByIdAndDelete(req.params.id);

    if (!deletedProject) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Project deleted successfully",
      project: deletedProject,
    });
  } catch (err) {
    console.error("Error deleting project:", err);
    res.status(500).json({
      success: false,
      message: "Server error while deleting project",
    });
  }
});

// @desc    Get projects statistics
// @route   GET /api/projects/stats/summary
// @access  Public
router.get("/stats/summary", async (req, res) => {
  try {
    const totalProjects = await project.countDocuments();

    // Get all technologies and count unique ones
    const allProjects = await project.find({}, "technologies");
    const allTechnologies = allProjects.flatMap(
      (project) => project.technologies
    );
    const uniqueTechnologies = [...new Set(allTechnologies)].length;

    // Get categories count
    const categories = await project.distinct("category");
    const uniqueCategories = categories.length;

    res.status(200).json({
      success: true,
      stats: {
        totalProjects,
        uniqueTechnologies,
        uniqueCategories,
        categories: categories,
      },
    });
  } catch (err) {
    console.error("Error fetching stats:", err);
    res.status(500).json({
      success: false,
      message: "Server error while fetching statistics",
    });
  }
});

export default router;
