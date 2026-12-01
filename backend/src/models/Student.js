import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const DEFAULT_AVATAR = '/default-avatar.svg';

const DEFAULT_COURSES = [
  { code: 'CS 106B', name: 'Programming Abstractions', professor: 'Prof. Julie Zelenski', room: 'Gates Hall B01', units: 5, color: 'bg-primary-fixed text-primary', tag: 'CS' },
  { code: 'MATH 51', name: 'Linear Alg & Multivariable', professor: 'Prof. Brian Conrad', room: 'Sloan Hall 380', units: 5, color: 'bg-secondary-fixed text-secondary', tag: 'MATH' },
  { code: 'PSYC 1', name: 'Intro to Cognitive Psychology', professor: 'Prof. James Gross', room: 'Memorial Auditorium', units: 3, color: 'bg-tertiary-fixed text-on-tertiary-fixed-variant', tag: 'PSYC' },
  { code: 'ENGL 10', name: 'Technical Writing & Ethics', professor: 'Prof. Sarah Mesle', room: 'Margaret Jacks 200', units: 3, color: 'bg-surface-container-highest text-on-surface', tag: 'ENGL' },
];

const DEFAULT_CONNECTED_ACCOUNTS = [
  { id: 'canvas', name: 'Canvas LMS', status: 'Connected', sub: 'Last synced 12m ago', isLinked: true, icon: 'hub', color: 'bg-error-container text-error' },
  { id: 'gcal', name: 'Google Calendar', status: 'Connected', sub: 'University G-Suite', isLinked: true, icon: 'event_available', color: 'bg-secondary-fixed text-secondary' },
  { id: 'notion', name: 'Notion Workspace', status: 'Not linked', sub: 'Sync study notes', isLinked: false, icon: 'edit_note', color: 'bg-surface-container-highest text-on-surface' },
];

const studentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    studentId: {
      type: String,
      unique: true,
      trim: true,
    },
    role: {
      type: String,
      enum: {
        values: ['STUDENT', 'TEACHER'],
        message: 'Role must be STUDENT or TEACHER',
      },
      default: 'STUDENT',
      uppercase: true,
      trim: true,
      index: true,
    },
    university: {
      type: String,
      trim: true,
      default: 'Stanford University',
    },
    major: {
      type: String,
      trim: true,
      default: 'Computer Science (B.S.)',
    },
    degree: {
      type: String,
      trim: true,
      default: 'Undergraduate Student',
    },
    classYear: {
      type: String,
      trim: true,
      default: 'Class of 2026',
    },
    gradDate: {
      type: String,
      trim: true,
      default: 'spring-2026',
    },
    location: {
      type: String,
      trim: true,
      default: 'Palo Alto, CA',
    },
    timezone: {
      type: String,
      trim: true,
      default: 'Pacific Time (UTC-7)',
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [250, 'Bio cannot exceed 250 characters'],
      default: 'Focused on staying ahead of assignment deadlines this term.',
    },
    gpa: {
      type: String,
      default: '3.84',
    },
    completedMilestones: {
      type: Number,
      default: 0,
    },
    onTimeRate: {
      type: String,
      default: '100%',
    },
    currentStreak: {
      type: Number,
      default: 1,
    },
    personalBestStreak: {
      type: Number,
      default: 1,
    },
    avatar: {
      type: String,
      default: DEFAULT_AVATAR,
    },
    notifications: {
      email: { type: Boolean, default: true },
      push: { type: Boolean, default: true },
      digest: { type: Boolean, default: true },
    },
    courses: {
      type: [mongoose.Schema.Types.Mixed],
      default: () => DEFAULT_COURSES,
    },
    connectedAccounts: {
      type: [mongoose.Schema.Types.Mixed],
      default: () => DEFAULT_CONNECTED_ACCOUNTS,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        delete ret.password;
        return ret;
      },
    },
  }
);

studentSchema.pre('save', async function preSave(next) {
  if (!this.studentId) {
    const year = new Date().getFullYear();
    const suffix = Math.floor(1000 + Math.random() * 9000);
    const prefix = this.role === 'TEACHER' ? 'TCH' : 'STU';
    this.studentId = `${prefix}-${year}-${suffix}`;
  }

  if (!this.isModified('password')) {
    return next();
  }

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

studentSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const Student = mongoose.model('Student', studentSchema);

export default Student;
