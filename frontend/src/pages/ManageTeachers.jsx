import React, { useEffect, useState } from 'react';
import API from '../services/api';
import { toast } from 'react-toastify';

const ManageTeachers = () => {
  const [teachers, setTeachers] = useState([]);

  useEffect(() => {
    API.get('/admin/teachers').then(res => setTeachers(res.data));
  }, []);

  const deleteTeacher = async (id) => {
    if (!window.confirm('Delete this teacher?')) return;
    try {
      await API.delete(`/admin/users/${id}`);
      toast.success('Teacher deleted');
      setTeachers(teachers.filter(t => t.user?._id !== id));
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">Manage Teachers</h1>
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-100">
            <tr><th className="px-4 py-3 text-left">Name</th><th className="px-4 py-3 text-left">Email</th><th className="px-4 py-3 text-left">Employee ID</th><th className="px-4 py-3 text-left">Department</th><th className="px-4 py-3">Actions</th></tr>
          </thead>
          <tbody>
            {teachers.map(t => (
              <tr key={t._id} className="border-t">
                <td className="px-4 py-3">{t.user?.name}</td>
                <td className="px-4 py-3">{t.user?.email}</td>
                <td className="px-4 py-3">{t.employeeId}</td>
                <td className="px-4 py-3">{t.department}</td>
                <td className="px-4 py-3 text-center">
                  <button onClick={() => deleteTeacher(t.user?._id)} className="text-red-600 hover:text-red-800">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageTeachers;
