import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { toast } from 'react-toastify';

const ManageStudents = () => {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = () => {
    API.get('/admin/students').then(res => setStudents(res.data));
  };

  const deleteStudent = async (id) => {
    if (!window.confirm('Delete this student?')) return;
    try {
      await API.delete(`/admin/users/${id}`);
      toast.success('Student deleted');
      fetchStudents();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Manage Students</h1>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr><th className="px-4 py-3 text-left">Name</th><th className="px-4 py-3 text-left">Email</th><th className="px-4 py-3 text-left">Roll No</th><th className="px-4 py-3 text-left">Department</th><th className="px-4 py-3 text-left">Attendance</th><th className="px-4 py-3">Actions</th></tr>
          </thead>
          <tbody>
            {students.map(s => (
              <tr key={s._id} className="border-t">
                <td className="px-4 py-3">{s.user?.name}</td>
                <td className="px-4 py-3">{s.user?.email}</td>
                <td className="px-4 py-3">{s.rollNo}</td>
                <td className="px-4 py-3">{s.department}</td>
                <td className="px-4 py-3">{s.attendancePercentage?.toFixed(1)}%</td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => deleteStudent(s.user?._id)} className="text-red-600 hover:text-red-800">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageStudents;
