import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import { Bell, CheckCircle2, ArrowLeft } from 'lucide-react';
import { toast } from 'react-toastify';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await API.get('/notifications');
      setNotifications(res.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to load notifications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((item) => (item._id === id ? { ...item, read: true } : item)));
      toast.success('Notification marked as read');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to mark notification read');
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8 flex flex-col gap-4 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Notifications</h1>
          <p className="mt-2 text-slate-500">Review the latest alerts, reminders, and announcements in one place.</p>
        </div>
        <Link to="/" className="inline-flex items-center gap-2 rounded-full bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
          <ArrowLeft size={16} /> Back to home
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {loading ? (
          <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
            <div className="animate-pulse space-y-4">
              <div className="h-8 w-3/4 rounded-xl bg-slate-200" />
              <div className="h-4 w-full rounded-xl bg-slate-200" />
              <div className="h-4 w-full rounded-xl bg-slate-200" />
            </div>
          </div>
        ) : notifications.length ? (
          notifications.map((notification) => (
            <div key={notification._id} className={`rounded-[2rem] border p-6 shadow-sm transition ${notification.read ? 'border-slate-200 bg-slate-50' : 'border-indigo-400/20 bg-indigo-50'}`}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-indigo-600">
                    <Bell size={16} /> {notification.type}
                  </div>
                  <h2 className="mt-4 text-xl font-semibold text-slate-900">{notification.title}</h2>
                  <p className="mt-2 text-slate-600">{notification.message}</p>
                </div>
                {!notification.read && (
                  <button onClick={() => markRead(notification._id)} className="inline-flex items-center gap-2 rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500">
                    <CheckCircle2 size={16} /> Mark read
                  </button>
                )}
              </div>
              <p className="mt-4 text-xs uppercase tracking-[0.24em] text-slate-400">{new Date(notification.createdAt).toLocaleString()}</p>
            </div>
          ))
        ) : (
          <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
            <p className="text-slate-600">No notifications found. You are all caught up.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Notifications;
