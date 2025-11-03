import express from "express";
import bodyParser from "body-parser";
import cors from "cors";
import dotenv from "dotenv";
import './config/mongoose-connection.js';
import contactRoute from "./routes/contact.js";
import projectsRoute from "./routes/projects.js";

dotenv.config();
const app = express();

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ 
  limit: '50mb', 
  extended: true,
  parameterLimit: 50000
}));


app.use(cors());
app.use(bodyParser.json());

// Routes
app.use("/api/contact", contactRoute);
app.use("/api/projects", projectsRoute);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
