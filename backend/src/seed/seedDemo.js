import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { ensureLocalMongo } from '../utils/ensureLocalMongo.js';
import Student from '../models/Student.js';
import Task from '../models/Task.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const STUDENT_ACCOUNT = {
  name: 'Krishna Biswas',
  email: 'krishna@example.com',
  role: 'STUDENT',
  studentId: 'STU-2026-1042',
  university: 'Stanford University',
  major: 'Computer Science (B.S.)',
  degree: 'Undergraduate · B.S. in Computer Science',
  classYear: 'Class of 2026',
  gradDate: 'spring-2026',
  location: 'Campus',
  timezone: 'Pacific Time (UTC-7)',
  bio: 'Managing semester assignments, coding labs, and exam milestones with StudyFlow.',
  gpa: '3.88',
  completedMilestones: 24,
  onTimeRate: '96%',
  currentStreak: 7,
  personalBestStreak: 14,
  avatar: '/avatar-krishna.jpg',
};

const TEACHER_ACCOUNT = {
  name: 'Mohamad Jaid',
  email: 'mohamad@example.com',
  role: 'TEACHER',
  studentId: 'TCH-2026-0101',
  university: 'Stanford University',
  major: 'Computer Science & Systems Engineering',
  degree: 'Faculty · Course Instructor & Academic Mentor',
  classYear: 'Faculty',
  gradDate: 'spring-2026',
  location: 'Gates Computer Science',
  timezone: 'Pacific Time (UTC-7)',
  bio: 'Instructor monitoring student deliverable velocity and assigning weekly coursework.',
  gpa: '4.00',
  completedMilestones: 0,
  onTimeRate: '100%',
  currentStreak: 15,
  personalBestStreak: 30,
  avatar: '/avatar-mohamad.jpg',
};

function buildInitialTasksForKrishna(teacher) {
  return [
    {
      title: 'Data Structures & Recursion Lab',
      course: 'CS 106B',
      subject: 'CS',
      dueDate: 'Nov 30, 2026 · 11:59 PM',
      dueDateTime: new Date('2026-11-30T23:59:00Z'),
      priority: 'high',
      status: 'inprogress',
      progress: 65,
      description: 'Complete recursive backtracking exercises and unit tests.',
    },
    {
      title: 'Linear Algebra Eigenvalues Problem Set',
      course: 'MATH 51',
      subject: 'MATH',
      dueDate: 'Dec 02, 2026 · 5:00 PM',
      dueDateTime: new Date('2026-12-02T17:00:00Z'),
      priority: 'high',
      status: 'pending',
      progress: 0,
      description: 'Assigned by instructor: complete sections 5.1 through 5.4.',
      assignedBy: teacher._id,
      assignedByName: teacher.name,
    },
    {
      title: 'Technical Writing Peer Review',
      course: 'ENGL 10',
      subject: 'ENGL',
      dueDate: 'Submitted Nov 24',
      dueDateTime: new Date('2026-11-24T23:59:00Z'),
      priority: 'medium',
      status: 'completed',
      progress: 100,
      grade: 'Submitted',
      description: 'Reviewed two peer outlines on AI ethics.',
    },
  ];
}

async function upsertUser(profile, password) {
  let user = await Student.findOne({ email: profile.email }).select('+password');
  if (!user) {
    user = await Student.create({
      ...profile,
      password,
    });
    console.log(`Seeded ${profile.role} account: ${user.name} (${user.email})`);
    return user;
  }

  let updated = false;
  if (user.role !== profile.role) {
    user.role = profile.role;
    updated = true;
  }
  if (user.name !== profile.name) {
    user.name = profile.name;
    updated = true;
  }
  if (profile.avatar && user.avatar !== profile.avatar) {
    user.avatar = profile.avatar;
    updated = true;
  }
  const passwordMatches = await user.comparePassword(password);
  if (!passwordMatches) {
    user.password = password;
    updated = true;
  }
  if (updated) {
    await user.save();
  }
  console.log(`Verified ${profile.role} account: ${user.name} (${user.email})`);
  return user;
}

async function seedDemo() {
  const studentPassword = process.env.SEED_STUDENT_PASSWORD;
  const teacherPassword = process.env.SEED_TEACHER_PASSWORD;

  if (!studentPassword || !teacherPassword) {
    throw new Error(
      'SEED_STUDENT_PASSWORD and SEED_TEACHER_PASSWORD must be set in backend/.env before seeding.'
    );
  }
  if (studentPassword === teacherPassword) {
    throw new Error('SEED_STUDENT_PASSWORD and SEED_TEACHER_PASSWORD must not be the same.');
  }

  try {
    await ensureLocalMongo(process.env.MONGODB_URI);
    await connectDB(process.env.MONGODB_URI);

    const teacher = await upsertUser(TEACHER_ACCOUNT, teacherPassword);
    const krishna = await upsertUser(STUDENT_ACCOUNT, studentPassword);

    const krishnaTaskCount = await Task.countDocuments({ userId: krishna._id });
    if (krishnaTaskCount === 0) {
      const tasks = buildInitialTasksForKrishna(teacher).map((t) => ({
        ...t,
        userId: krishna._id,
      }));
      await Task.insertMany(tasks);
      console.log(`Seeded ${tasks.length} initial tasks for ${krishna.email}`);
    } else {
      console.log(`${krishna.email} already has ${krishnaTaskCount} tasks; skipping task seed.`);
    }

    // Ensure any legacy demo student without a role has STUDENT role
    await Student.updateMany({ role: { $exists: false } }, { $set: { role: 'STUDENT' } });
  } finally {
    await mongoose.disconnect();
  }
}

seedDemo().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exit(1);
});
