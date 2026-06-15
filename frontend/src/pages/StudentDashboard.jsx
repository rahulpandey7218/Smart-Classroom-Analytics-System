import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import DashboardNotificationBell from '../components/DashboardNotificationBell';
import { TrendingUp, ClipboardCheck } from 'lucide-react';
import { ResponsiveContainer, RadialBarChart, RadialBar, XAxis, YAxis, CartesianGrid, Tooltip, LineChart, Line, Legend } from 'recharts';

const badgeStyles = {
  strong: 'bg-emerald-100 text-emerald-700',
  average: 'bg-amber-100 text-amber-700',
  weak: 'bg-rose-100 text-rose-700'
};

const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [profilePicFile, setProfilePicFile] = useState(null);
  const [uploadingProfilePic, setUploadingProfilePic] = useState(false);

  useEffect(() => {
    API.get('/student/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Unable to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  const handleProfilePicUpload = async () => {
    if (!profilePicFile) return;
    setUploadingProfilePic(true);
    try {
      const formData = new FormData();
      formData.append('picture', profilePicFile);
      const res = await API.post('/student/profile-picture', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setData((prev) => ({ ...prev, profile: { ...prev.profile, profilePicUrl: res.data.profilePicUrl } }));
      setProfilePicFile(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploadingProfilePic(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-10 rounded-xl bg-slate-200" />
          <div className="grid gap-4 lg:grid-cols-3">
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

  const { profile, healthScore, healthLabel, riskLevel, assignmentCompletion, averageEngagement, subjectHeatmap, timeline, badges, recommendations, activityTrend = [], assignments } = data;
  const upcomingDeadlines = assignments?.filter((assignment) => assignment.dueDate && new Date(assignment.dueDate) > new Date()).slice(0, 5);
  const healthData = [{ name: 'Health', value: healthScore, fill: '#6366f1' }];
  const progressChart = activityTrend.map((item) => ({ name: item.date, completed: item.completed, pending: item.pending }));
  const performanceHeatmap = subjectHeatmap.map((item) => ({ subject: item.subject, score: item.score, level: item.level }));

  return (
    <div className="relative p-6 max-w-7xl mx-auto">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 rounded-b-[3rem] bg-gradient-to-b from-indigo-700/20 via-slate-950/10 to-transparent blur-3xl" />
      <div className="relative rounded-[2rem] border border-white/10 bg-slate-950/95 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Student Dashboard</h1>
            <p className="mt-2 text-slate-300">Personalized academic health insights and recommendations.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <DashboardNotificationBell />
            <span className="inline-flex items-center gap-2 rounded-full bg-indigo-100/15 px-4 py-2 text-sm font-semibold text-indigo-200 ring-1 ring-indigo-200/10">Role: Student</span>
            <Link to="/student/assignments" className="inline-flex items-center rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-500 transition">View Assignments</Link>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[0.9fr_0.6fr]">
        <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-3xl bg-slate-950 p-6 text-white">
              <p className="text-sm uppercase tracking-[0.28em] text-slate-400">Academic Health</p>
              <p className="mt-4 text-3xl font-semibold">{healthLabel}</p>
              <p className="mt-2 text-slate-300">Score: {healthScore}%</p>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Risk Level</p>
              <p className="mt-4 text-2xl font-semibold text-slate-900">{riskLevel}</p>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Assignment Completion</p>
              <p className="mt-4 text-2xl font-semibold text-slate-900">{assignmentCompletion}%</p>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Engagement</p>
              <p className="mt-4 text-2xl font-semibold text-slate-900">{averageEngagement}%</p>
            </div>
          </div>

          <div className="mt-8 grid gap-6 lg:grid-cols-[0.7fr_0.3fr]">
            <div className="rounded-3xl bg-slate-100 p-6">
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Health Gauge</p>
              <div className="mt-6 h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart innerRadius="70%" outerRadius="100%" data={healthData} startAngle={180} endAngle={0}>
                    <RadialBar minAngle={15} background clockWise dataKey="value" cornerRadius={20} />
                    <Legend iconSize={8} layout="vertical" verticalAlign="middle" align="right" />
                    <Tooltip />
                  </RadialBarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="rounded-3xl bg-white p-6 shadow-sm">
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Student Profile</p>
              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-4">
                  <div className="relative h-24 w-24 overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-sm">
                    {profile.profilePicUrl ? (
                      <img src={profile.profilePicUrl} alt="Profile" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-indigo-500 text-3xl font-semibold text-white">{profile.user?.name?.charAt(0) || 'S'}</div>
                    )}
                  </div>
                  <div>
                    <h2 className="text-2xl font-semibold text-slate-900">{profile.user?.name}</h2>
                    <p className="text-sm text-slate-500">{profile.user?.email}</p>
                  </div>
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <p className="text-slate-600">Roll No: {profile.rollNo}</p>
                <p className="text-slate-600">Department: {profile.department}</p>
                <p className="text-slate-600">Semester: {profile.semester}</p>
                {data.classDetails && (
                  <p className="text-slate-600">Class: {data.classDetails.name}</p>
                )}
                {data.classDetails && (
                  <p className="text-slate-600">Section: {data.classDetails.section || 'A'}</p>
                )}
                {data.classDetails && (
                  <p className="text-slate-600">Subjects: {data.classDetails.subjects?.join(', ') || 'N/A'}</p>
                )}
              </div>

              <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-slate-50 p-4">
                <label className="mb-2 block text-sm font-semibold text-slate-700">Upload Profile Picture</label>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setProfilePicFile(e.target.files?.[0] || null)}
                    className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none"
                  />
                  <button
                    type="button"
                    disabled={!profilePicFile || uploadingProfilePic}
                    onClick={handleProfilePicUpload}
                    className="inline-flex items-center justify-center rounded-3xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {uploadingProfilePic ? 'Uploading...' : 'Upload Picture'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] border border-white/10 bg-slate-900/95 p-6 text-slate-200 shadow-2xl shadow-slate-950/20">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-slate-400">Notifications</p>
                <p className="mt-2 text-slate-300">Notifications are hidden until you tap the bell icon.</p>
              </div>
              <DashboardNotificationBell />
            </div>
          </div>

          <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Upcoming Deadlines</p>
            <div className="mt-6 space-y-4">
              {upcomingDeadlines?.length ? upcomingDeadlines.map((assignment) => (
                <div key={assignment._id} className="rounded-3xl bg-slate-950/5 p-4 border border-slate-200">
                  <p className="font-semibold text-slate-900">{assignment.title}</p>
                  <p className="mt-1 text-slate-600">Due: {new Date(assignment.dueDate).toLocaleDateString()}</p>
                  <p className="mt-1 text-slate-600">Subject: {assignment.subject}</p>
                </div>
              )) : <p className="text-slate-500">No upcoming deadlines found.</p>}
            </div>
          </div>

          <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Badges</p>
            <div className="mt-6 flex flex-wrap gap-3">
              {badges.length ? badges.map((badge) => (
                <span key={badge} className="rounded-full bg-indigo-100 px-4 py-2 text-sm font-semibold text-indigo-700">{badge}</span>
              )) : <span className="rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-600">No badges unlocked yet</span>}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[0.95fr_0.45fr]">
        <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Recommendations</p>
              <h2 className="mt-2 text-2xl font-semibold text-slate-900">AI Study Plan</h2>
            </div>
            <div className="rounded-full bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-700">Priority actions</div>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {recommendations.map((item, index) => (
              <div key={index} className="rounded-3xl bg-slate-950/5 p-5 border border-slate-200">
                <p className="text-sm text-slate-500">Recommendation {index + 1}</p>
                <p className="mt-3 text-slate-800">{item}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Academic Timeline</p>
          <div className="mt-6 space-y-4">
            {timeline.map((event, index) => (
              <div key={index} className="rounded-3xl bg-slate-950/5 p-4 border border-slate-200">
                <p className="text-sm text-slate-500">{event.date}</p>
                <p className="mt-2 text-slate-900 font-semibold">{event.title}</p>
                <p className="mt-1 text-slate-600">{event.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-2">
        <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Progress Overview</p>
              <h2 className="text-2xl font-semibold text-slate-900">Assignment Progress</h2>
            </div>
            <TrendingUp className="text-indigo-600" />
          </div>
          <div className="mt-6 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={progressChart} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fill: '#475569' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#475569' }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="completed" stroke="#22c55e" strokeWidth={3} dot={{ r: 3 }} />
                <Line type="monotone" dataKey="pending" stroke="#f59e0b" strokeWidth={3} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Performance Heatmap</p>
              <h2 className="text-2xl font-semibold text-slate-900">Subject Strength</h2>
            </div>
            <ClipboardCheck className="text-indigo-600" />
          </div>
          <div className="mt-6 grid gap-4">
            {performanceHeatmap.map((item) => (
              <div key={item.subject} className={`rounded-3xl p-5 ${badgeStyles[item.level] || 'bg-slate-100'}`}>
                <div className="flex items-center justify-between gap-3">
                  <p className="font-semibold text-slate-900">{item.subject}</p>
                  <span className="text-sm uppercase tracking-[0.2em] text-slate-600">{item.level}</span>
                </div>
                <p className="mt-3 text-3xl font-semibold text-slate-900">{item.score}%</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
export default StudentDashboard;
