import mongoose from 'mongoose';
import config from "config";
import debug from 'debug';
const dbgr = debug("development:mongoose")

mongoose
  .connect(`${config.get('MONGODB_URI')}/ShaguftaPortfolio`, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => dbgr('✅ MongoDB connected successfully'))
  .catch((err) => dbgr('❌ MongoDB connection error:', err.message));

export default mongoose.connection;