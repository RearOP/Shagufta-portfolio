import React from "react";
import { motion } from "framer-motion";
import Hero from "./components/Hero";
import About from "./components/About";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import Navbar from "./components/Navbar"; // This import should be correct now
import Footer from "./components/Footer";
import CreateProject from "./components/Create_project";
import EditProject from "./components/EditProject";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import ProjectsTable from "./components/ProjectsTable";

function App() {
  return (
    <div className="app">
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route
            path="/"
            element={
              <>
                <Hero />
                <About />
                <Projects />
                <Contact />
                <Footer />
              </>
            }
          />
          <Route path="/createProject" element={<CreateProject />} />
          <Route path="/manageProjects" element={<ProjectsTable />} />
          <Route path="/editProject/:id" element={<EditProject />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
