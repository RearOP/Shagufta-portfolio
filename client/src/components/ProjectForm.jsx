import React, { useState } from "react";
import { motion } from "framer-motion";
import Particles from "./Particles";
import { useNavigate } from "react-router-dom";

const ProjectForm = ({ onSubmit, initialData = {}, isEdit = false }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: initialData.title || "",
    category: initialData.category || "",
    description: initialData.description || "",
    technologies: initialData.technologies || [],
    links: {
      live: initialData.links?.live || "",
      github: initialData.links?.github || "",
    },
    image: initialData.image
      ? `data:image/jpeg;base64,${initialData.image}`
      : null,
    imageFile: null,
  });

  const [newTech, setNewTech] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Compress image function
  const compressImage = (file, maxWidth = 800, quality = 0.7) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target.result;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          let width = img.width;
          let height = img.height;

          if (width > maxWidth) {
            height = (height * maxWidth) / width;
            width = maxWidth;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              resolve(blob);
            },
            "image/jpeg",
            quality
          );
        };
      };
    });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name.startsWith("links.")) {
      const linkField = name.split(".")[1];
      setFormData((prev) => ({
        ...prev,
        links: {
          ...prev.links,
          [linkField]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/gif",
        "image/webp",
      ];
      if (!allowedTypes.includes(file.type)) {
        setErrors((prev) => ({
          ...prev,
          image: "Please select a valid image file (JPEG, PNG, GIF, WebP)",
        }));
        return;
      }

      if (file.size > 10 * 1024 * 1024) {
        setErrors((prev) => ({
          ...prev,
          image:
            "Image size too large. Please select an image smaller than 10MB.",
        }));
        return;
      }

      setErrors((prev) => ({
        ...prev,
        image: "",
      }));

      try {
        const compressedBlob = await compressImage(file);

        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData((prev) => ({
            ...prev,
            image: reader.result,
            imageFile: new File([compressedBlob], file.name, {
              type: "image/jpeg",
              lastModified: Date.now(),
            }),
          }));
        };
        reader.readAsDataURL(compressedBlob);
      } catch (error) {
        console.error("Error compressing image:", error);
        const reader = new FileReader();
        reader.onloadend = () => {
          setFormData((prev) => ({
            ...prev,
            image: reader.result,
            imageFile: file,
          }));
        };
        reader.readAsDataURL(file);
      }
    }
  };

  const handleAddTechnology = (e) => {
    e.preventDefault();
    if (newTech.trim() && !formData.technologies.includes(newTech.trim())) {
      setFormData((prev) => ({
        ...prev,
        technologies: [...prev.technologies, newTech.trim()],
      }));
      setNewTech("");

      if (errors.technologies) {
        setErrors((prev) => ({
          ...prev,
          technologies: "",
        }));
      }
    }
  };

  const handleRemoveTechnology = (techToRemove) => {
    setFormData((prev) => ({
      ...prev,
      technologies: prev.technologies.filter((tech) => tech !== techToRemove),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrors({});

    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    } else if (formData.title.trim().length < 4) {
      newErrors.title = "Title must be at least 4 characters long";
    }

    if (!formData.category.trim()) {
      newErrors.category = "Category is required";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    }

    if (formData.technologies.length === 0) {
      newErrors.technologies = "At least one technology is required";
    }

    if (!isEdit && !formData.imageFile) {
      newErrors.image = "Project image is required";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setIsSubmitting(false);
      return;
    }

    try {
      await onSubmit(formData);
    } catch (error) {
      console.error("Error in form submission:", error);
      setErrors((prev) => ({
        ...prev,
        submit: error.message,
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="min-h-screen relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-black via-gray-900 to-black py-12">
      <Particles quantity={80} />

      <div className="absolute inset-0 opacity-30">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-900 rounded-full mix-blend-soft-light filter blur-3xl animate-pulse-slow"></div>
        <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-blue-900 rounded-full mix-blend-soft-light filter blur-3xl animate-pulse-medium"></div>
        <div className="absolute bottom-1/4 left-1/3 w-96 h-96 bg-cyan-900 rounded-full mix-blend-soft-light filter blur-3xl animate-pulse-slow"></div>
      </div>

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-black/50 to-black"></div>

      <div className="container mx-auto px-4 z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="max-w-2xl mx-auto"
        >
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
            className="text-center mb-12"
          >
            <motion.h1
              className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white tracking-tighter"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.5 }}
            >
              <span className="bg-gradient-to-r from-white to-gray-400 bg-clip-text text-transparent">
                {isEdit ? "Edit Project" : "Add Project"}
              </span>
            </motion.h1>

            <motion.div
              initial={{ width: 0 }}
              animate={{ width: "200px" }}
              transition={{ duration: 1.5, delay: 0.8 }}
              className="mx-auto h-px bg-gradient-to-r from-transparent via-gray-500/50 to-transparent mb-6"
            ></motion.div>

            <motion.p
              className="text-lg text-gray-300 font-light tracking-wide"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 1 }}
            >
              {isEdit
                ? "Update your project details"
                : "Share your amazing work with the world"}
            </motion.p>

            {/* Back Button */}
            <motion.button
              onClick={() => navigate("/manageProjects")}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="mt-4 px-6 py-2 bg-gray-700/50 border border-gray-600/30 text-gray-300 rounded-lg hover:bg-gray-600/50 transition-all duration-300"
            >
              ← Back to Projects
            </motion.button>
          </motion.div>

          {/* Form - Rest of your existing form code remains the same */}
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.2 }}
            className="bg-gradient-to-br from-gray-900/50 to-black/50 backdrop-blur-sm border border-gray-600/30 rounded-2xl p-8 shadow-2xl shadow-purple-500/10"
          >
            {/* Title Field */}
            <div className="mb-8">
              <label
                htmlFor="title"
                className="block text-sm font-medium text-gray-300 mb-3 tracking-wide"
              >
                Project Title *
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                className={`w-full px-4 py-3 bg-gray-800/50 border rounded-lg shadow-sm focus:outline-none focus:ring-2 transition-all duration-300 text-white placeholder-gray-400 ${
                  errors.title
                    ? "border-red-500/50 focus:ring-red-500/50"
                    : "border-gray-600/50 focus:ring-purple-500/50 focus:border-purple-500/50"
                }`}
                placeholder="Enter project title (min. 4 characters)"
              />
              {errors.title && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-sm text-red-400 flex items-center gap-2"
                >
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {errors.title}
                </motion.p>
              )}
            </div>

            {/* Category Field */}
            <div className="mb-8">
              <label
                htmlFor="category"
                className="block text-sm font-medium text-gray-300 mb-3 tracking-wide"
              >
                Category *
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className={`w-full px-4 py-3 bg-gray-800/50 border rounded-lg shadow-sm focus:outline-none focus:ring-2 transition-all duration-300 text-white placeholder-gray-400 ${
                  errors.category
                    ? "border-red-500/50 focus:ring-red-500/50"
                    : "border-gray-600/50 focus:ring-blue-500/50 focus:border-blue-500/50"
                }`}
                placeholder="Enter project category"
              >
                <option value="" selected disabled>Select Category</option>
                <option value="Web Development">Web Development</option>
                <option value="Mobile App">Mobile App</option>

              </select>
              {errors.category && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-sm text-red-400 flex items-center gap-2"
                >
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {errors.category}
                </motion.p>
              )}
            </div>

            {/* Description Field */}
            <div className="mb-8">
              <label
                htmlFor="description"
                className="block text-sm font-medium text-gray-300 mb-3 tracking-wide"
              >
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                className={`w-full px-4 py-3 bg-gray-800/50 border rounded-lg shadow-sm focus:outline-none focus:ring-2 transition-all duration-300 text-white placeholder-gray-400 resize-none ${
                  errors.description
                    ? "border-red-500/50 focus:ring-red-500/50"
                    : "border-gray-600/50 focus:ring-cyan-500/50 focus:border-cyan-500/50"
                }`}
                placeholder="Enter project description"
                rows="4"
              />
              {errors.description && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-sm text-red-400 flex items-center gap-2"
                >
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {errors.description}
                </motion.p>
              )}
            </div>

            {/* Technologies Field - Your existing technologies code */}
            <div className="mb-8">
              <label
                htmlFor="technologies"
                className="block text-sm font-medium text-gray-300 mb-3 tracking-wide"
              >
                Technologies *
              </label>

              {/* Searchable Select */}
              <div className="relative">
                <input
                  type="text"
                  value={newTech}
                  onChange={(e) => setNewTech(e.target.value)}
                  onKeyPress={(e) =>
                    e.key === "Enter" &&
                    (e.preventDefault(), handleAddTechnology(e))
                  }
                  className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600/50 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500/50 transition-all duration-300 text-white placeholder-gray-400"
                  placeholder="Type a technology or select from dropdown..."
                  list="technologies-list"
                />

                {/* Datalist for dropdown suggestions */}
                <datalist id="technologies-list" className="bg-gray-800">
                  <option value="HTML5" />
                  <option value="CSS3" />
                  <option value="JavaScript" />
                  <option value="TypeScript" />
                  <option value="React" />
                  <option value="Vue" />
                  <option value="Angular" />
                  <option value="Node.js" />
                  <option value="Express" />
                  <option value="MongoDB" />
                  <option value="MySQL" />
                  <option value="PostgreSQL" />
                  <option value="Python" />
                  <option value="Django" />
                  <option value="Flask" />
                  <option value="PHP" />
                  <option value="Laravel" />
                  <option value="WordPress" />
                  <option value="Java" />
                  <option value="Spring Boot" />
                  <option value="C#" />
                  <option value="ASP.NET" />
                  <option value="Ruby" />
                  <option value="Ruby on Rails" />
                  <option value="Swift" />
                  <option value="Kotlin" />
                  <option value="Flutter" />
                  <option value="React Native" />
                  <option value="Tailwind CSS" />
                  <option value="Bootstrap" />
                  <option value="SASS" />
                  <option value="Git" />
                  <option value="Docker" />
                  <option value="AWS" />
                  <option value="Firebase" />
                  <option value="GraphQL" />
                  <option value="REST API" />
                </datalist>
              </div>

              {/* Quick Select Buttons */}
              <div className="flex flex-wrap gap-2 mt-3">
                {["React", "JavaScript", "Node.js", "Python", "PHP"].map(
                  (tech) => (
                    <motion.button
                      key={tech}
                      type="button"
                      onClick={() => {
                        setNewTech(tech);
                        setTimeout(
                          () =>
                            handleAddTechnology({ preventDefault: () => {} }),
                          100
                        );
                      }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-3 py-1 bg-gray-700/50 border border-gray-600/30 rounded-lg text-gray-300 text-sm hover:bg-gray-600/50 transition-all duration-300"
                    >
                      {tech}
                    </motion.button>
                  )
                )}
              </div>

              {/* Add Button */}
              <motion.button
                type="button"
                onClick={handleAddTechnology}
                disabled={!newTech.trim()}
                whileHover={{ scale: newTech.trim() ? 1.05 : 1 }}
                whileTap={{ scale: newTech.trim() ? 0.95 : 1 }}
                className={`w-full mt-3 px-6 py-3 bg-gradient-to-r from-purple-900/30 to-blue-900/30 border text-white font-medium rounded-lg transition-all duration-300 group relative overflow-hidden ${
                  newTech.trim()
                    ? "border-purple-700/30 hover:border-purple-600/50 cursor-pointer"
                    : "border-gray-600/30 cursor-not-allowed opacity-50"
                }`}
              >
                <span className="relative z-10">Add Technology</span>
                <div className="absolute inset-0 bg-gradient-to-r from-purple-700/10 to-blue-700/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </motion.button>

              {errors.technologies && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-sm text-red-400 flex items-center gap-2 mb-3"
                >
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {errors.technologies}
                </motion.p>
              )}

              {/* Selected Technologies Tags */}
              <div className="flex flex-wrap gap-2 mt-4">
                {formData.technologies.map((tech, index) => (
                  <motion.span
                    key={index}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-900/40 to-blue-900/40 px-3 py-2 rounded-full text-sm border border-purple-700/30"
                  >
                    <span className="text-gray-200">{tech}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTechnology(tech)}
                      className="text-gray-400 hover:text-red-400 focus:outline-none transition-colors duration-200 text-lg"
                    >
                      ×
                    </button>
                  </motion.span>
                ))}
              </div>
            </div>

            {/* Links Fields - Your existing links code */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-300 mb-4 tracking-wide">
                Project Links
              </label>

              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="live-demo"
                    className="block text-sm text-gray-400 mb-2"
                  >
                    Live Demo
                  </label>
                  <input
                    type="url"
                    id="live-demo"
                    name="links.live"
                    value={formData.links.live}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600/50 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-cyan-500/50 transition-all duration-300 text-white placeholder-gray-400"
                    placeholder="https://your-project.com"
                  />
                </div>

                <div>
                  <label
                    htmlFor="github"
                    className="block text-sm text-gray-400 mb-2"
                  >
                    GitHub Repository
                  </label>
                  <input
                    type="url"
                    id="github"
                    name="links.github"
                    value={formData.links.github}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-gray-800/50 border border-gray-600/50 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all duration-300 text-white placeholder-gray-400"
                    placeholder="https://github.com/username/repo"
                  />
                </div>
              </div>
            </div>

            {/* Image Field */}
            <div className="mb-8">
              <label
                htmlFor="image"
                className="block text-sm font-medium text-gray-300 mb-3 tracking-wide"
              >
                Project Image {!isEdit && "*"}
              </label>
              <div
                className={`border-2 border-dashed rounded-lg p-6 text-center transition-all duration-300 hover:border-cyan-500/30 ${
                  errors.image ? "border-red-500/50" : "border-gray-600/50"
                }`}
              >
                <input
                  type="file"
                  id="image"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <label htmlFor="image" className="cursor-pointer block">
                  <svg
                    className="w-12 h-12 mx-auto text-gray-400 mb-3"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <p className="text-gray-400 text-sm mb-1">
                    {formData.image
                      ? "Change image"
                      : "Click to upload project image"}
                  </p>
                  <p className="text-gray-500 text-xs">
                    JPEG, PNG, GIF, WebP (Max 10MB)
                  </p>
                  {isEdit && (
                    <p className="text-gray-500 text-xs mt-1">
                      Leave empty to keep current image
                    </p>
                  )}
                </label>
              </div>
              {errors.image && (
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-2 text-sm text-red-400 flex items-center gap-2"
                >
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {errors.image}
                </motion.p>
              )}
              {formData.image && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-4 text-center"
                >
                  <p className="text-sm text-gray-400 mb-2">Image preview:</p>
                  <img
                    src={formData.image}
                    alt="Preview"
                    className="mx-auto max-w-xs rounded-lg border border-gray-600/30 shadow-lg"
                  />
                </motion.div>
              )}
            </div>

            {/* Submit Error */}
            {errors.submit && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-6 p-4 bg-red-900/20 border border-red-500/30 rounded-lg"
              >
                <p className="text-red-400 text-sm flex items-center gap-2">
                  <svg
                    className="w-4 h-4"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                      clipRule="evenodd"
                    />
                  </svg>
                  {errors.submit}
                </p>
              </motion.div>
            )}

            {/* Submit Button */}
            <motion.button
              type="submit"
              disabled={isSubmitting}
              whileHover={{
                scale: isSubmitting ? 1 : 1.02,
                boxShadow: isSubmitting
                  ? "none"
                  : "0 10px 30px rgba(168, 85, 247, 0.3)",
              }}
              whileTap={{ scale: isSubmitting ? 1 : 0.98 }}
              className={`w-full py-4 px-8 rounded-full font-medium tracking-wider uppercase text-sm transition-all duration-500 group relative overflow-hidden ${
                isSubmitting
                  ? "bg-gray-700 cursor-not-allowed"
                  : "bg-gradient-to-r from-purple-900/30 to-blue-900/30 border border-purple-700/30 hover:border-purple-600/50"
              }`}
            >
              <span className="relative z-10 flex items-center justify-center gap-2 text-white">
                {isSubmitting ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    {isEdit ? "Updating Project..." : "Creating Project..."}
                  </>
                ) : (
                  <>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                        clipRule="evenodd"
                      />
                    </svg>
                    {isEdit ? "Update Project" : "Create Project"}
                  </>
                )}
              </span>
              {!isSubmitting && (
                <>
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-700/10 to-blue-700/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -skew-x-12 animate-shine"></div>
                </>
              )}
            </motion.button>
          </motion.form>
        </motion.div>
      </div>

      {/* Corner decorations */}
      <div className="absolute top-8 left-8 w-16 h-16 border-t-2 border-l-2 border-cyan-700/20 rounded-tl-lg"></div>
      <div className="absolute top-8 right-8 w-16 h-16 border-t-2 border-r-2 border-purple-700/20 rounded-tr-lg"></div>
      <div className="absolute bottom-8 left-8 w-16 h-16 border-b-2 border-l-2 border-blue-700/20 rounded-bl-lg"></div>
      <div className="absolute bottom-8 right-8 w-16 h-16 border-b-2 border-r-2 border-violet-700/20 rounded-br-lg"></div>
    </section>
  );
};

export default ProjectForm;
