import React, { useEffect, useState } from 'react';
import API from '../services/api';
import DashboardNotificationBell from '../components/DashboardNotificationBell';
import { Users, UserCheck, BookOpen, TrendingUp, ShieldCheck } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell } from 'recharts';

const COLORS = ['#6366f1', '#22c55e', '#f97316', '#f43f5e', '#0ea5e9'];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    API.get('/admin/dashboard')
      .then((res) => setStats(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-10 w-1/3 rounded-xl bg-slate-200" />
          <div className="grid gap-4 md:grid-cols-4">
            <div className="h-40 rounded-3xl bg-slate-200" />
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

  const { totalStudents, totalTeachers, totalClasses, totalUsers, attendanceByDepartment = [], topDepartments = [], performanceBreakdown = [], institutionTrend = [], issues = [] } = stats || {};

  const cards = [
    { title: 'Total Students', value: totalStudents || 0, icon: Users, color: 'bg-blue-600' },
    { title: 'Total Teachers', value: totalTeachers || 0, icon: UserCheck, color: 'bg-emerald-600' },
    { title: 'Total Classes', value: totalClasses || 0, icon: BookOpen, color: 'bg-purple-600' },
    { title: 'Total Users', value: totalUsers || 0, icon: TrendingUp, color: 'bg-orange-500' },
    { title: 'Security Violations', value: stats?.totalProxyAttempts || 0, icon: ShieldCheck, color: 'bg-rose-600' }
  ];

  return (
    <div className="relative p-6 max-w-7xl mx-auto space-y-6">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 rounded-b-[3rem] bg-gradient-to-b from-violet-500/15 via-slate-950/5 to-transparent blur-3xl" />
      <div className="relative rounded-[2rem] border border-white/10 bg-slate-950/95 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
            <p className="mt-2 text-slate-300">Institution performance, classroom health, and strategic analytics.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <DashboardNotificationBell />
            <button
              onClick={async () => {
                try {
                  const res = await API.post('/admin/reset-student-profiles');
                  alert(`Success: ${JSON.stringify(res.data)}`);
                } catch (err) {
                  alert(`Error: ${err.response?.data?.message || err.message}`);
                }
              }}
              className="rounded-full bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-sm font-semibold text-white"
            >
              Fix Student Profiles
            </button>
            <button
              onClick={async () => {
                try {
                  const res = await API.get('/admin/debug-students');
                  console.log('Debug data:', res.data);
                  alert('Debug data logged to console!');
                } catch (err) {
                  alert(`Error: ${err.response?.data?.message || err.message}`);
                }
              }}
              className="rounded-full bg-slate-600 hover:bg-slate-500 px-4 py-2 text-sm font-semibold text-white"
            >
              Debug Students
            </button>
            <div className="rounded-full bg-slate-100/10 px-4 py-2 text-sm font-semibold text-slate-200 inline-flex items-center gap-2"><ShieldCheck size={16} /> Central Admin View</div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-5">
        {cards.map((card, idx) => (
          <div key={idx} className={`${card.color} text-white rounded-[2rem] p-6 shadow-lg`}>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm opacity-90">{card.title}</p>
                <p className="mt-3 text-3xl font-bold">{card.value}</p>
              </div>
              <card.icon size={36} className="opacity-90" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.7fr_0.3fr]">
        <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Classroom Attendance</p>
              <h2 className="text-2xl font-semibold text-slate-900">Department Trend</h2>
            </div>
            <TrendingUp className="text-indigo-600" />
          </div>
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attendanceByDepartment} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="department" tick={{ fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#475569' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="attendance" name="Attendance %" fill="#6366f1" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Top Departments</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900">Leaderboards</h2>
          <div className="mt-6 space-y-4">
            {topDepartments.length ? topDepartments.map((dept, idx) => (
              <div key={dept.department} className="rounded-3xl bg-slate-950/5 p-4 border border-slate-200">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-slate-900">{idx + 1}. {dept.department}</p>
                  <span className="text-sm text-slate-600">{dept.attendance}%</span>
                </div>
                <p className="mt-2 text-slate-600">Average grade: {dept.averageGrade}</p>
              </div>
            )) : <p className="text-slate-500">No top department data available.</p>}
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.7fr_0.3fr]">
        <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Performance Breakdown</p>
              <h2 className="text-2xl font-semibold text-slate-900">Institution Score</h2>
            </div>
            <Users className="text-indigo-600" />
          </div>
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={performanceBreakdown} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3}>
                  {performanceBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Governance Alerts</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900">Priority Issues</h2>
          <div className="mt-6 space-y-4">
            {issues.length ? issues.map((issue, idx) => (
              <div key={idx} className="rounded-3xl bg-slate-950/5 p-4 border border-slate-200">
                <p className="text-slate-900 font-semibold">{issue.title}</p>
                <p className="mt-2 text-slate-600">{issue.details}</p>
              </div>
            )) : <p className="text-slate-500">No open issues at this time.</p>}
          </div>
        </div>
      </div>

      <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
        <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Security Violations</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-900">Fake GPS Attempts</h2>
        <div className="mt-6 space-y-4">
          {stats?.repeatProxyViolations?.length ? stats.repeatProxyViolations.map((violation) => (
            <div key={violation.studentId} className="rounded-3xl bg-slate-950/5 p-4 border border-slate-200">
              <p className="font-semibold text-slate-900">{violation.name || violation.rollNo}</p>
              <p className="mt-1 text-slate-600">Roll No: {violation.rollNo}</p>
              <p className="mt-2 text-slate-600">Attempts: {violation.attempts}</p>
            </div>
          )) : <p className="text-slate-500">No repeat fake GPS attendance attempts detected.</p>}
        </div>
      </div>

      <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Institution Trend</p>
            <h2 className="text-2xl font-semibold text-slate-900">Quarterly Growth</h2>
          </div>
          <ShieldCheck className="text-indigo-600" />
        </div>
        <div className="mt-6 h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={institutionTrend} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="quarter" tick={{ fill: '#475569' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#475569' }} axisLine={false} tickLine={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#22c55e" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
