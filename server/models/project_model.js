import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        minlength: 4,
    },
    category: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    technologies: {
        type: [String],
        required: true,
    },
    links: {
        live: {
            type: String,
            default: '#',
        },
        github: {
            type: String,
            default: '#',
        },
    },
    image: {
        type: Buffer,
        // required : true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },  
}, { timestamps: true });

export default mongoose.model('project', projectSchema);