import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Task title is required'],
      trim: true,
      maxlength: [200, 'Task title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: '',
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
      maxlength: [50, 'Subject cannot exceed 50 characters'],
    },
    course: {
      type: String,
      trim: true,
      maxlength: [60, 'Course cannot exceed 60 characters'],
      default: '',
    },
    dueDate: {
      type: String,
      required: [true, 'Due date is required'],
      trim: true,
      maxlength: [100, 'Due date cannot exceed 100 characters'],
    },
    dueDateTime: {
      type: Date,
      default: null,
    },
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high'],
        message: 'Priority must be low, medium, or high',
      },
      default: 'medium',
      lowercase: true,
      trim: true,
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'inprogress', 'completed'],
        message: 'Status must be pending, inprogress, or completed',
      },
      default: 'pending',
      lowercase: true,
      trim: true,
    },
    progress: {
      type: Number,
      min: [0, 'Progress cannot be less than 0'],
      max: [100, 'Progress cannot exceed 100'],
      default: 0,
    },
    timeLeft: {
      type: String,
      trim: true,
    },
    pair: {
      type: String,
      trim: true,
    },
    assets: {
      type: Number,
      min: 0,
    },
    grade: {
      type: String,
      trim: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'User ID is required'],
      index: true,
    },
    assignedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      default: null,
    },
    assignedByName: {
      type: String,
      trim: true,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        if (ret.userId) {
          ret.userId = ret.userId.toString();
        }
        if (ret.assignedBy) {
          ret.assignedBy = ret.assignedBy.toString();
        }
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

taskSchema.index({ userId: 1, createdAt: -1 });

const Task = mongoose.model('Task', taskSchema);

export default Task;
