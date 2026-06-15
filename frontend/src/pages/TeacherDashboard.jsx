import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { Link } from 'react-router-dom';
import DashboardNotificationBell from '../components/DashboardNotificationBell';
import { Clock3, BarChart3, Sparkles } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const TeacherDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([API.get('/teacher/dashboard'), API.get('/teacher/classes')])
      .then(([dashboardRes, classesRes]) => {
        setDashboard(dashboardRes.data);
        setClasses(classesRes.data);
      })
      .catch((err) => setError(err.response?.data?.message || 'Unable to load teacher dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-10 rounded-xl bg-slate-200" />
          <div className="grid gap-4 md:grid-cols-3">
            <div className="h-40 rounded-3xl bg-slate-200" />
            <div className="h-40 rounded-3xl bg-slate-200" />
            <div className="h-40 rounded-3xl bg-slate-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return <div className="p-6 max-w-7xl mx-auto text-red-600">{error}</div>;
  }

  const { classes: classSummary = [], weakStudents = [], ranking = [], suggestions = [], assignedSubjects = [], todaySchedule = [], studentsAtRisk = [], recentActivities = [] } = dashboard || {};

  return (
    <div className="relative p-6 max-w-7xl mx-auto space-y-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 rounded-b-[3rem] bg-gradient-to-b from-cyan-500/15 via-slate-950/5 to-transparent blur-3xl" />
      <div className="relative rounded-[2rem] border border-white/10 bg-slate-950/95 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Teacher Dashboard</h1>
            <p className="mt-2 text-slate-300">Class health, weak student alerts, and intelligent teaching insights.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <DashboardNotificationBell />
            <Link to="/teacher/assignments" className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition">Assignments</Link>
            <Link to="/teacher/preview-student-assignments" className="rounded-full border border-white/20 bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition">Preview Student View</Link>
          </div>
        </div>
      </div>

      <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Class Management</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Assignments & Progress</h2>
          </div>
          <span className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">Review class assignments</span>
        </div>
        <div className="mt-6 space-y-3">
          {classes.length ? classes.map((cls) => (
            <div key={cls._id} className="flex flex-col gap-3 rounded-3xl border border-slate-200 bg-slate-950/5 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-slate-900">{cls.name || `${cls.department} ${cls.semester} Sem - Section ${cls.section || 'A'}`}</p>
                <p className="mt-1 text-sm text-slate-600">{cls.subjects?.join(', ') || 'No subjects available'}</p>
              </div>
              <Link
                to="/teacher/assignments"
                className="inline-flex items-center justify-center rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition"
              >
                Open Assignments
              </Link>
            </div>
          )) : <p className="text-slate-500">No assigned classes found.</p>}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
        <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Assigned Classes</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">{classSummary.length}</p>
        </div>
        <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Subjects Assigned</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">{assignedSubjects.length}</p>
          <p className="mt-2 text-slate-500">{assignedSubjects.join(', ') || 'No subjects yet'}</p>
        </div>
        <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Pending Reviews</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">{dashboard?.pendingAssignmentReviews ?? 0}</p>
          <p className="mt-2 text-slate-500">Review student submissions fast</p>
        </div>
        <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Overdue Assignments</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">{dashboard?.overdueAssignments ?? 0}</p>
          <p className="mt-2 text-slate-500">Follow up on late tasks</p>
        </div>
        <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">At-risk Students</p>
          <p className="mt-3 text-3xl font-semibold text-slate-900">{studentsAtRisk.length}</p>
          <p className="mt-2 text-slate-500">Actionable performance alerts</p>
        </div>
      </div>

      <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Today's Schedule</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-900">Active Sessions</h2>
          </div>
          <Clock3 className="text-indigo-600" />
        </div>
        <div className="mt-6 space-y-3">
          {todaySchedule.length ? todaySchedule.map((item, idx) => (
            <div key={idx} className="rounded-3xl bg-slate-950/5 p-4 border border-slate-200">
              <p className="font-semibold text-slate-900">{item.subject} - {item.className}</p>
              <p className="mt-1 text-slate-600">{item.day} {item.startTime} - {item.endTime}</p>
              <p className="mt-1 text-slate-600">Section: {item.section}</p>
            </div>
          )) : <p className="text-slate-500">No scheduled teaching sessions found for today.</p>}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {classSummary.map((cls) => (
          <div key={cls.id} className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-slate-500">{cls.name}</p>
                <p className="mt-1 text-slate-500 text-sm">Section: {cls.section || 'A'} • Subjects: {cls.subjects?.join(', ') || 'N/A'}</p>
                <h2 className="mt-3 text-2xl font-semibold text-slate-900">Class Health</h2>
              </div>
              <div className="rounded-full bg-indigo-100 px-3 py-2 text-sm font-semibold text-indigo-700">{cls.semester} Sem</div>
            </div>
            <div className="mt-6 grid gap-3">
              <div className="rounded-3xl bg-slate-950/5 p-4">
                <p className="text-sm text-slate-500">Assignment Completion</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{cls.assignmentCompletion}%</p>
              </div>
              <div className="rounded-3xl bg-slate-950/5 p-4">
                <p className="text-sm text-slate-500">Performance Score</p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{cls.performanceScore}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.7fr_0.3fr]">
        <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Weak Student Detection</p>
              <h2 className="text-2xl font-semibold text-slate-900">At-risk learners</h2>
            </div>
            <Sparkles className="text-indigo-600" />
          </div>
          <div className="mt-6 overflow-x-auto">
            <table className="min-w-full text-left">
              <thead className="border-b border-slate-200 text-slate-500">
                <tr>
                  <th className="py-3 pr-6">Student</th>
                  <th className="py-3 pr-6">Roll No.</th>
                  <th className="py-3">Department</th>
                </tr>
              </thead>
              <tbody>
                {weakStudents.length ? weakStudents.map((student) => (
                  <tr key={student._id} className="border-b border-slate-200">
                    <td className="py-4 pr-6 text-slate-900">{student.user?.name || 'Student'}</td>
                    <td className="py-4 pr-6 text-slate-600">{student.rollNo}</td>
                    <td className="py-4 text-slate-900">{student.department}</td>
                  </tr>
                )) : <tr><td colSpan="3" className="py-4 text-slate-500">No weak students identified.</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Teaching Suggestions</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">AI Insights</h2>
              </div>
              <Clock3 className="text-indigo-600" />
            </div>
            <div className="mt-6 space-y-4">
              {suggestions.map((suggestion, idx) => (
                <div key={idx} className="rounded-3xl bg-slate-950/5 p-4 border border-slate-200">
                  <p className="text-slate-700">{suggestion}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Top Students</p>
            <div className="mt-4 space-y-3">
              {ranking.length ? ranking.map((student, idx) => (
                <div key={idx} className="rounded-3xl bg-slate-950/5 p-4">
                  <p className="font-semibold text-slate-900">{student.name}</p>
                </div>
              )) : <p className="text-slate-500">Ranking data not available yet.</p>}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Class Overview</p>
            <h2 className="text-2xl font-semibold text-slate-900">Assignment Completion</h2>
          </div>
          <BarChart3 className="text-indigo-600" />
        </div>
        <div className="mt-6 h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={classSummary} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#475569' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="assignmentCompletion" fill="#22c55e" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">Recent Activities</h2>
        <div className="space-y-4 mb-6">
          {recentActivities.length ? recentActivities.map((activity, idx) => (
            <div key={idx} className="rounded-3xl bg-slate-950/5 p-4 border border-slate-200">
              <p className="text-sm text-slate-500">{activity.date}</p>
              <p className="mt-2 font-semibold text-slate-900">{activity.title}</p>
              <p className="mt-1 text-slate-600">{activity.student}</p>
            </div>
          )) : <p className="text-slate-500">No recent activities available.</p>}
        </div>
      </div>

      <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
        <h2 className="text-xl font-semibold text-slate-900 mb-4">Managed Classes</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-3 pr-6">Class</th>
                <th className="py-3 pr-6">Department</th>
                <th className="py-3 pr-6">Students</th>
                <th className="py-3">Perf. Score</th>
              </tr>
            </thead>
            <tbody>
              {classes.map((cls) => (
                <tr key={cls._id} className="border-b border-slate-200">
                  <td className="py-4 pr-6 text-slate-900">{cls.name}</td>
                  <td className="py-4 pr-6 text-slate-600">{cls.department}</td>
                  {(() => {
                    const validStudents = (cls.students || []).filter(Boolean);
                    const totalStudents = validStudents.length || cls.studentCount || 0;
                    return (
                      <>
                        <td className="py-4 pr-6 text-slate-600">{totalStudents}</td>
                        <td className="py-4 text-slate-900">{cls.performanceScore ?? 'N/A'}</td>
                      </>
                    );
                  })()}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
