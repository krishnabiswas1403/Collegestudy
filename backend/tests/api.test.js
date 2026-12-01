import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import app from '../src/app.js';
import Student from '../src/models/Student.js';

let mongoServer;
let server;
let baseUrl;

describe('StudyFlow Backend API Integration Tests', () => {
  let studentAToken;
  let studentBToken;
  let teacherToken;
  let studentAId;
  let createdTaskId;
  let assignedTaskId;

  before(async () => {
    process.env.JWT_SECRET = 'test_jwt_secret_for_integration_suite_only';
    process.env.JWT_EXPIRES_IN = '1d';
    process.env.CLIENT_URL = 'http://localhost:5173';

    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());

    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /api/health returns service and database status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.database, 'connected');
  });

  it('CORS allows configured frontend origin http://localhost:5173', async () => {
    const res = await fetch(`${baseUrl}/api/health`, {
      headers: { Origin: 'http://localhost:5173' },
    });

    assert.equal(res.status, 200);
    assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  });

  it('POST /api/auth/register creates student with bcrypt-hashed password and returns JWT', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Priya Sharma',
        email: 'priya.sharma@university.edu',
        password: 'StudyFlow#2025!',
        major: 'Computer Science (B.S.)',
      }),
    });
    const body = await res.json();

    assert.equal(res.status, 201);
    assert.equal(body.success, true);
    assert.ok(body.token);
    assert.equal(body.student.email, 'priya.sharma@university.edu');
    assert.equal(body.student.role, 'STUDENT');
    assert.equal(body.student.password, undefined);

    studentAToken = body.token;
    studentAId = body.student.id;

    // Verify password in MongoDB is actually bcrypt-hashed
    const dbStudent = await Student.findById(studentAId).select('+password');
    assert.notEqual(dbStudent.password, 'StudyFlow#2025!');
    assert.match(dbStudent.password, /^\$2[aby]\$/);
  });

  it('POST /api/auth/register rejects duplicate email and invalid input', async () => {
    const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Duplicate User',
        email: 'priya.sharma@university.edu',
        password: 'AnotherPassword1!',
      }),
    });
    assert.equal(dupRes.status, 409);

    const badRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'A',
        email: 'not-an-email',
        password: '123',
      }),
    });
    assert.equal(badRes.status, 400);
  });

  it('POST /api/auth/login authenticates valid credentials and rejects wrong password', async () => {
    const badRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'priya.sharma@university.edu',
        password: 'WrongPassword!',
      }),
    });
    assert.equal(badRes.status, 401);

    const okRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'priya.sharma@university.edu',
        password: 'StudyFlow#2025!',
      }),
    });
    const okBody = await okRes.json();

    assert.equal(okRes.status, 200);
    assert.ok(okBody.token);
    assert.equal(okBody.student.email, 'priya.sharma@university.edu');
  });

  it('GET /api/auth/me and PUT /api/auth/profile require JWT and return/update profile', async () => {
    const unauthRes = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(unauthRes.status, 401);

    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    const meBody = await meRes.json();
    assert.equal(meRes.status, 200);
    assert.equal(meBody.student.id, studentAId);

    const updateRes = await fetch(`${baseUrl}/api/auth/profile`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentAToken}`,
      },
      body: JSON.stringify({ bio: 'Studying algorithms and databases.' }),
    });
    const updateBody = await updateRes.json();
    assert.equal(updateRes.status, 200);
    assert.equal(updateBody.student.bio, 'Studying algorithms and databases.');
  });

  it('POST /api/tasks creates a task owned by the authenticated student', async () => {
    const unauthRes = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Unauthorized Task', subject: 'CS', dueDate: 'Tomorrow' }),
    });
    assert.equal(unauthRes.status, 401);

    const invalidRes = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentAToken}`,
      },
      body: JSON.stringify({ title: '', priority: 'urgent' }),
    });
    assert.equal(invalidRes.status, 400);

    const createRes = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentAToken}`,
      },
      body: JSON.stringify({
        title: 'Graph Algorithms Lab',
        description: 'Implement Dijkstra and Bellman-Ford',
        subject: 'CS',
        course: 'CS 161',
        dueDate: 'Nov 30, 2026 · 11:59 PM',
        priority: 'high',
        status: 'inprogress',
        progress: 40,
      }),
    });
    const createBody = await createRes.json();

    assert.equal(createRes.status, 201);
    assert.equal(createBody.task.title, 'Graph Algorithms Lab');
    assert.equal(createBody.task.userId, studentAId);
    createdTaskId = createBody.task.id;
  });

  it('Enforces strict per-student task isolation across GET, PUT, PATCH, and DELETE', async () => {
    // Register Student B
    const regB = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Liam Chen',
        email: 'liam.chen@university.edu',
        password: 'LiamPassword#1',
      }),
    });
    const regBBody = await regB.json();
    studentBToken = regBBody.token;

    // Student B cannot see Student A's tasks in GET /api/tasks
    const listBRes = await fetch(`${baseUrl}/api/tasks`, {
      headers: { Authorization: `Bearer ${studentBToken}` },
    });
    const listBBody = await listBRes.json();
    assert.equal(listBRes.status, 200);
    assert.equal(listBBody.tasks.length, 0);

    // Student B cannot view, edit, update status, or delete Student A's task
    const getBRes = await fetch(`${baseUrl}/api/tasks/${createdTaskId}`, {
      headers: { Authorization: `Bearer ${studentBToken}` },
    });
    assert.equal(getBRes.status, 403);

    const putBRes = await fetch(`${baseUrl}/api/tasks/${createdTaskId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentBToken}`,
      },
      body: JSON.stringify({ title: 'Hacked Title' }),
    });
    assert.equal(putBRes.status, 403);

    const patchBRes = await fetch(`${baseUrl}/api/tasks/${createdTaskId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentBToken}`,
      },
      body: JSON.stringify({ status: 'completed' }),
    });
    assert.equal(patchBRes.status, 403);

    const delBRes = await fetch(`${baseUrl}/api/tasks/${createdTaskId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${studentBToken}` },
    });
    assert.equal(delBRes.status, 403);
  });

  it('Owner can view, edit, update status, and delete their own task', async () => {
    // View list
    const listRes = await fetch(`${baseUrl}/api/tasks`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    const listBody = await listRes.json();
    assert.equal(listRes.status, 200);
    assert.equal(listBody.tasks.length, 1);

    // Edit task
    const editRes = await fetch(`${baseUrl}/api/tasks/${createdTaskId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentAToken}`,
      },
      body: JSON.stringify({
        title: 'Graph Algorithms Lab (Updated)',
        priority: 'medium',
      }),
    });
    const editBody = await editRes.json();
    assert.equal(editRes.status, 200);
    assert.equal(editBody.task.title, 'Graph Algorithms Lab (Updated)');
    assert.equal(editBody.task.priority, 'medium');

    // Update status
    const statusRes = await fetch(`${baseUrl}/api/tasks/${createdTaskId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentAToken}`,
      },
      body: JSON.stringify({ status: 'completed' }),
    });
    const statusBody = await statusRes.json();
    assert.equal(statusRes.status, 200);
    assert.equal(statusBody.task.status, 'completed');
    assert.equal(statusBody.task.progress, 100);

    // Invalid ID format returns 400
    const badIdRes = await fetch(`${baseUrl}/api/tasks/not-a-valid-object-id`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    assert.equal(badIdRes.status, 400);

    // Delete task
    const delRes = await fetch(`${baseUrl}/api/tasks/${createdTaskId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    assert.equal(delRes.status, 200);

    // Confirm deleted
    const afterDelRes = await fetch(`${baseUrl}/api/tasks/${createdTaskId}`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    assert.equal(afterDelRes.status, 404);
  });

  it('Enforces role-based access for STUDENT and TEACHER and supports teacher progress monitoring & task assignment', async () => {
    // Create a teacher account in test DB
    await Student.create({
      name: 'Mohamad Jaid',
      email: 'mohamad.test@example.com',
      password: 'TeacherTest#Password1',
      role: 'TEACHER',
    });

    const teacherLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'mohamad.test@example.com',
        password: 'TeacherTest#Password1',
      }),
    });
    const teacherLoginBody = await teacherLoginRes.json();
    assert.equal(teacherLoginRes.status, 200);
    assert.equal(teacherLoginBody.student.role, 'TEACHER');
    teacherToken = teacherLoginBody.token;

    // Student cannot access teacher routes (403)
    const studentTryTeacher = await fetch(`${baseUrl}/api/teacher/students`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    assert.equal(studentTryTeacher.status, 403);

    // Teacher cannot access student personal /api/tasks endpoint (403)
    const teacherTryStudentTasks = await fetch(`${baseUrl}/api/tasks`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    assert.equal(teacherTryStudentTasks.status, 403);

    // Teacher assigns a task to Student A
    const assignRes = await fetch(`${baseUrl}/api/teacher/tasks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${teacherToken}`,
      },
      body: JSON.stringify({
        studentId: studentAId,
        title: 'Algorithm Complexity Worksheet',
        course: 'CS 161',
        subject: 'CS',
        dueDate: 'Dec 10, 2026 · 11:59 PM',
        priority: 'high',
        description: 'Analyze Big-O bounds for recurrence relations.',
      }),
    });
    const assignBody = await assignRes.json();
    assert.equal(assignRes.status, 201);
    assert.equal(assignBody.task.userId, studentAId);
    assert.equal(assignBody.task.assignedByName, 'Mohamad Jaid');
    assignedTaskId = assignBody.task.id;

    // Student A sees the assigned task and updates its status
    const studentListRes = await fetch(`${baseUrl}/api/tasks`, {
      headers: { Authorization: `Bearer ${studentAToken}` },
    });
    const studentListBody = await studentListRes.json();
    assert.equal(studentListRes.status, 200);
    assert.equal(studentListBody.tasks.some((t) => t.id === assignedTaskId), true);

    const studentCompleteRes = await fetch(`${baseUrl}/api/tasks/${assignedTaskId}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${studentAToken}`,
      },
      body: JSON.stringify({ status: 'completed' }),
    });
    assert.equal(studentCompleteRes.status, 200);

    // Teacher views registered students and sees updated progress
    const rosterRes = await fetch(`${baseUrl}/api/teacher/students`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    const rosterBody = await rosterRes.json();
    assert.equal(rosterRes.status, 200);
    assert.equal(rosterBody.students.every((s) => s.role === 'STUDENT'), true);
    const studentAEntry = rosterBody.students.find((s) => s.id === studentAId);
    assert.ok(studentAEntry);
    assert.equal(studentAEntry.progressSummary.completedTasks, 1);
    assert.equal(studentAEntry.progressSummary.completionRate, 100);

    // Teacher inspects Student A's tasks directly
    const inspectRes = await fetch(`${baseUrl}/api/teacher/students/${studentAId}/tasks`, {
      headers: { Authorization: `Bearer ${teacherToken}` },
    });
    const inspectBody = await inspectRes.json();
    assert.equal(inspectRes.status, 200);
    assert.equal(inspectBody.tasks.length, 1);
    assert.equal(inspectBody.tasks[0].status, 'completed');
  });
});
