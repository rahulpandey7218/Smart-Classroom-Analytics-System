import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const Analytics = () => {
  const [data, setData] = useState({});
  const [trends, setTrends] = useState([]);
  const [weakStudents, setWeakStudents] = useState([]);

  useEffect(() => {
    API.get('/analytics/dashboard').then(res => setData(res.data));
    API.get('/analytics/attendance-trends').then(res => setTrends(res.data));
    API.get('/analytics/weak-students').then(res => setWeakStudents(res.data));
  }, []);

  const COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444'];

  const pieData = [
    { name: 'Present', value: data.averageAttendance || 0 },
    { name: 'Absent', value: 100 - (data.averageAttendance || 0) }
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Analytics Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-bold mb-4">Attendance Overview</h3>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} fill="#8884d8" dataKey="value" label>
                {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-bold mb-4">Weak Students</h3>
          <p className="text-4xl font-bold text-red-500">{data.weakStudentsCount || 0}</p>
          <p className="text-gray-600 mt-2">Students with attendance &lt; 75%</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-bold mb-4">Total Students</h3>
          <p className="text-4xl font-bold text-indigo-600">{data.totalStudents || 0}</p>
        </div>
      </div>
      <div className="bg-white p-6 rounded-lg shadow mb-6">
        <h3 className="text-lg font-bold mb-4">Attendance Trends (Last 30 Days)</h3>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={trends}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="_id" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="present" stroke="#4f46e5" name="Present" />
            <Line type="monotone" dataKey="total" stroke="#94a3b8" name="Total" />
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">Weak Students List</h3>
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr><th className="px-4 py-3 text-left">Name</th><th className="px-4 py-3 text-left">Roll No</th><th className="px-4 py-3 text-left">Department</th><th className="px-4 py-3 text-left">Attendance %</th></tr>
          </thead>
          <tbody>
            {weakStudents.map(s => (
              <tr key={s._id} className="border-t">
                <td className="px-4 py-3">{s.user?.name}</td>
                <td className="px-4 py-3">{s.rollNo}</td>
                <td className="px-4 py-3">{s.department}</td>
                <td className="px-4 py-3 text-red-600 font-bold">{s.attendancePercentage?.toFixed(1)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Analytics;
