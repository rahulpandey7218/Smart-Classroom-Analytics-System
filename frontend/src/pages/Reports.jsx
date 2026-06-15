import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { useAuth } from '../context/AuthContext.jsx';

const Reports = () => {
  const { user } = useAuth();
  const [assignmentSummary, setAssignmentSummary] = useState(null);
  const [performance, setPerformance] = useState([]);

  useEffect(() => {
    if (user?.role === 'student') {
      API.get('/assignment').then(res => {
        const assignments = res.data;
        const submitted = assignments.filter(a => a.submissions?.some((sub) => sub.student?.toString?.() === user._id || sub.student?._id?.toString?.() === user._id)).length;
        const overdue = assignments.filter(a => a.dueDate && new Date(a.dueDate) < new Date() && !a.submissions?.some((sub) => sub.student?.toString?.() === user._id || sub.student?._id?.toString?.() === user._id)).length;
        setAssignmentSummary({ total: assignments.length, submitted, overdue });
      }).catch((err) => console.error('Assignment summary load failed:', err));
      API.get('/student/performance').then(res => setPerformance(res.data)).catch((err) => console.error('Performance load failed:', err));
    }
  }, [user]);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">My Reports</h1>
      {assignmentSummary && (
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h2 className="text-xl font-bold mb-4">Assignment Summary</h2>
          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-blue-50 p-4 rounded"><div className="text-2xl font-bold">{assignmentSummary.total}</div><div className="text-sm">Total Assignments</div></div>
            <div className="bg-green-50 p-4 rounded"><div className="text-2xl font-bold text-green-600">{assignmentSummary.submitted}</div><div className="text-sm">Submitted</div></div>
            <div className="bg-red-50 p-4 rounded"><div className="text-2xl font-bold text-red-600">{assignmentSummary.overdue}</div><div className="text-sm">Overdue</div></div>
          </div>
        </div>
      )}
      <div className="bg-white p-6 rounded-lg shadow">
        <h2 className="text-xl font-bold mb-4">Performance Report</h2>
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr><th className="px-4 py-3 text-left">Subject</th><th className="px-4 py-3 text-left">Grade</th><th className="px-4 py-3 text-left">Engagement Score</th><th className="px-4 py-3 text-left">Weak Areas</th></tr>
          </thead>
          <tbody>
            {performance.map(p => (
              <tr key={p._id} className="border-t">
                <td className="px-4 py-3">{p.subject}</td>
                <td className="px-4 py-3 font-bold">{p.overallGrade}</td>
                <td className="px-4 py-3">{p.engagementScore}/100</td>
                <td className="px-4 py-3">{p.weakAreas?.join(', ') || 'None'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Reports;
