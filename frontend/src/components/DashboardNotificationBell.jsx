import React, { useEffect, useMemo, useState } from 'react';
import { Bell } from 'lucide-react';
import API from '../services/api';

// Safe wrapper for useSocket to avoid errors
let useSocketSafe = () => ({ notifications: [] });
try {
  const { useSocket } = require('../context/SocketContext');
  useSocketSafe = useSocket;
} catch (e) {
  console.log('SocketContext not available');
}

/**
 * In-dashboard notification bell.
 * - notifications stay hidden until bell is clicked
 * - on click: expand dropdown and fetch notifications (once) from GET /notifications
 */
const DashboardNotificationBell = ({ className = '' }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const { notifications: socketNotifications = [] } = useSocketSafe();

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await API.get('/notifications');
      setNotifications(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    // fetch only the first time user opens
    if (notifications.length > 0) return;
    fetchNotifications();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Update local notifications when socket notifications arrive
  useEffect(() => {
    if (socketNotifications && socketNotifications.length > 0) {
      // Merge socket notifications with existing ones, avoiding duplicates
      setNotifications((prev) => {
        const existingIds = new Set(prev.map((n) => n._id));
        const newNotifications = socketNotifications.filter((n) => !existingIds.has(n._id));
        return [...newNotifications, ...prev];
      });
    }
  }, [socketNotifications]);

  const toggle = () => setOpen((v) => !v);

  const markRead = async (id) => {
    try {
      await API.put(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((item) => (item._id === id ? { ...item, read: true } : item)));
    } catch {
      // keep silent; dashboard should not break
    }
  };

  return (
    <div className={`relative inline-block ${className}`}>
      <button
        type="button"
        onClick={toggle}
        className="relative inline-flex items-center justify-center rounded-full bg-white/10 px-3 py-2 text-sm font-semibold text-white hover:bg-white/15 transition"
        aria-label="Toggle notifications"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -right-2 -top-2 inline-flex h-6 min-w-[1.5rem] items-center justify-center rounded-full bg-red-500 px-1.5 text-xs font-semibold text-white">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* dropdown */}
      {open && (
        <div className="absolute right-0 mt-3 w-[22rem] max-w-[calc(100vw-2rem)] rounded-[1.25rem] border border-white/10 bg-slate-950/95 shadow-2xl shadow-slate-950/50 backdrop-blur-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-white/10">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-white">Notifications</p>
                <p className="text-xs text-slate-300">Tap to mark read</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-xs font-semibold text-slate-300 hover:text-white"
              >
                Close
              </button>
            </div>
          </div>

          <div className="px-4 py-3 max-h-80 overflow-auto">
            {loading ? (
              <div className="space-y-3">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-14 rounded-2xl bg-white/5 animate-pulse" />
                ))}
              </div>
            ) : notifications.length ? (
              <div className="space-y-3">
                {notifications.slice(0, 50).map((n) => (
                  <div
                    key={n._id}
                    className={`rounded-2xl border p-3 transition ${n.read ? 'border-white/10 bg-white/5' : 'border-indigo-400/30 bg-indigo-500/10'}`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-200">{n.type || 'Alert'}</p>
                        <p className="mt-2 text-sm font-semibold text-white">{n.title || 'Notification'}</p>
                        <p className="mt-1 text-xs text-slate-300">{n.message}</p>
                        <p className="mt-2 text-[11px] text-slate-400">{new Date(n.createdAt).toLocaleString()}</p>
                      </div>
                      {!n.read && (
                        <button
                          type="button"
                          onClick={() => markRead(n._id)}
                          className="shrink-0 rounded-full bg-indigo-600 px-3 py-1 text-[12px] font-semibold text-white hover:bg-indigo-500 transition"
                        >
                          Mark read
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-300">No notifications found.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardNotificationBell;

