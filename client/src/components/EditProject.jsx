import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import ProjectForm from './ProjectForm';

const EditProject = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchProject();
  }, [id]);

  const fetchProject = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Use the correct endpoint - remove "/fetch"
      const response = await fetch(`http://localhost:5000/api/projects/${id}`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      
      console.log('API Response:', data); // Debug log
      
      if (data.success && data.project) {
        setProject(data.project);
      } else {
        throw new Error(data.message || 'Project not found');
      }
    } catch (error) {
      console.error('Error fetching project:', error);
      setError(`Failed to load project: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (formData) => {
    try {
      const submitFormData = new FormData();
      submitFormData.append('title', formData.title.trim());
      submitFormData.append('category', formData.category.trim());
      submitFormData.append('description', formData.description.trim());
      submitFormData.append('technologies', JSON.stringify(formData.technologies));
      submitFormData.append('links', JSON.stringify(formData.links));
      
      if (formData.imageFile) {
        submitFormData.append('image', formData.imageFile);
      }

      const response = await fetch(`http://localhost:5000/api/projects/${id}`, {
        method: 'PUT',
        body: submitFormData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      if (data.success) {
        alert('Project updated successfully!');
        navigate('/manageProjects');
      } else {
        throw new Error(data.message || 'Failed to update project');
      }
    } catch (error) {
      console.error('Error updating project:', error);
      alert(error.message || 'Error updating project. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center"
        >
          <div className="text-white text-xl mb-4">Loading project...</div>
          <div className="w-8 h-8 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
        </motion.div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="text-red-400 text-xl mb-4">{error}</div>
          <div className="flex gap-4 justify-center">
            <button
              onClick={fetchProject}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-all duration-300"
            >
              Try Again
            </button>
            <button
              onClick={() => navigate('/manageProjects')}
              className="px-6 py-3 bg-gray-700 text-white rounded-lg font-medium hover:bg-gray-600 transition-all duration-300"
            >
              Back to Projects
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black">
      <ProjectForm 
        onSubmit={handleSubmit}
        initialData={project}
        isEdit={true}
      />
    </div>
  );
};

export default EditProject;