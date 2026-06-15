import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import API from '../services/api';
import { toast } from 'react-toastify';

const MarkAttendance = () => {
  const [searchParams] = useSearchParams();
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [students, setStudents] = useState([]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [subject, setSubject] = useState('');
  const [attendance, setAttendance] = useState({});
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [liveSession, setLiveSession] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [teacherLocation, setTeacherLocation] = useState(null);
  const [locLoading, setLocLoading] = useState(false);
  const [locError, setLocError] = useState('');
  const [allowedRadius, setAllowedRadius] = useState(150);
  const selectedClassObj = classes.find((cls) => cls._id === selectedClass);

  const fetchSessions = async () => {
    try {
      const res = await API.get('/attendance/sessions');
      setSessions(res.data.filter((session) => session.status === 'active'));
    } catch (err) {
      // ignore
    }
  };

  useEffect(() => {
    API.get('/teacher/classes')
      .then((res) => setClasses(res.data))
      .catch((err) => {
        console.error('Failed to load teacher classes', err);
        toast.error(err.response?.data?.message || 'Unable to load classes');
      });
    fetchSessions();
  }, []);

  const loadStudents = useCallback(async (classId) => {
    setSelectedClass(classId);
    const cls = classes.find((c) => c._id === classId);
    try {
      const res = await API.get(`/teacher/class-students/${classId}`);
      setStudents(res.data);
      const init = {};
      res.data.forEach((s) => {
        init[s._id] = 'present';
      });
      setAttendance(init);
      if (cls?.subjects?.length) {
        setSubject(cls.subjects[0]);
      }
    } catch (err) {
      console.error('Failed to load class students', err);
      setStudents([]);
      toast.error(err.response?.data?.message || 'Unable to load class students');
    }
  }, [classes]);

  useEffect(() => {
    const classId = searchParams.get('classId');
    if (classId && classes.length && classId !== selectedClass) {
      loadStudents(classId);
    }
  }, [classes, searchParams, selectedClass, loadStudents]);

  const captureTeacherLocation = () => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        const message = 'Geolocation is not available in your browser.';
        setLocError(message);
        return reject(new Error(message));
      }

      setLocLoading(true);
      setLocError('');
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
            accuracy: position.coords.accuracy
          };
          setTeacherLocation(location);
          setLocLoading(false);
          resolve(location);
        },
        (error) => {
          setLocLoading(false);
          const message = error.message || 'Unable to obtain current location.';
          setLocError(message);
          reject(new Error(message));
        },
        { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 }
      );
    });
  };

  const handleStartSession = async () => {
    if (!selectedClass || !subject) {
      return toast.error('Please select a class and subject first');
    }
    try {
      const location = teacherLocation || await captureTeacherLocation();
      if (!location) return;

      const res = await API.post('/attendance/sessions/start', {
        classId: selectedClass,
        subject,
        durationMinutes,
        notes: 'Teacher started secure live attendance session',
        teacherLocation: location,
        allowedRadiusMeters: allowedRadius
      });
      setLiveSession(res.data);
      fetchSessions();
      toast.success('Live session started. Share the PIN and QR code with students.');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Failed to start live session');
    }
  };

  const handleSubmit = async () => {
    const list = Object.keys(attendance).map(id => ({ studentId: id, status: attendance[id] }));
    try {
      await API.post('/attendance/mark', { attendanceList: list, subject, date, classId: selectedClass });
      toast.success('Attendance marked successfully');
    } catch (err) {
      toast.error('Failed to mark attendance');
    }
  };

  return (
    <div className="relative p-6 max-w-7xl mx-auto">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 rounded-b-[3rem] bg-gradient-to-b from-emerald-500/15 via-slate-950/5 to-transparent blur-3xl" />
      <div className="relative mb-6 rounded-[2rem] border border-white/10 bg-slate-950/95 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
        <h1 className="text-3xl font-bold text-white">Mark Attendance</h1>
        <p className="mt-2 text-slate-300">Start a live class session and mark attendance with a modern dashboard interface.</p>
      </div>
      <div className="relative rounded-[2rem] border border-white/10 bg-slate-950/95 p-6 shadow-2xl shadow-slate-950/40 text-slate-200 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <select className="border rounded-lg px-4 py-2" value={selectedClass} onChange={e => loadStudents(e.target.value)}>
            <option value="">Select Class</option>
            {classes.map(c => (
              <option key={c._id} value={c._id}>
                {c.name || `${c.department} ${c.semester} Sem - Section ${c.section || 'A'}`} {c.subjects?.length ? `(${c.subjects.join(', ')})` : ''}
              </option>
            ))}
          </select>
          <input type="date" className="border rounded-lg px-4 py-2" value={date} onChange={e => setDate(e.target.value)} />
          {selectedClassObj?.subjects?.length ? (
            <select className="border rounded-lg px-4 py-2" value={subject} onChange={e => setSubject(e.target.value)}>
              <option value="">Select Subject</option>
              {selectedClassObj.subjects.map((subj) => (
                <option key={subj} value={subj}>{subj}</option>
              ))}
            </select>
          ) : (
            <input type="text" placeholder="Subject" className="border rounded-lg px-4 py-2" value={subject} onChange={e => setSubject(e.target.value)} />
          )}
          <input type="number" min="15" max="180" className="border rounded-lg px-4 py-2" value={durationMinutes} onChange={e => setDurationMinutes(Number(e.target.value))} placeholder="Duration (minutes)" />
        </div>
        <div className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
          <button onClick={handleStartSession} className="rounded-3xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-5 py-3 text-white font-semibold hover:opacity-95 transition">Start Live Session</button>
          {selectedClassObj && (
            <div className="rounded-3xl bg-slate-900/90 border border-white/10 p-4 text-sm text-slate-200">
              <p className="font-semibold text-white">Selected Class</p>
              <p>Department: {selectedClassObj.department}</p>
              <p>Semester: {selectedClassObj.semester}</p>
              <p>Section: {selectedClassObj.section || 'A'}</p>
              <p>Subjects: {selectedClassObj.subjects?.length ? selectedClassObj.subjects.join(', ') : 'N/A'}</p>
              <p>Students: {selectedClassObj.students?.length ?? 'N/A'}</p>
            </div>
          )}
        </div>
        <div className="mt-4 rounded-3xl bg-slate-900/90 border border-white/10 p-4 text-slate-200">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-slate-400">Teacher location is required to secure QR/PIN attendance.</p>
              <p className="text-sm">Accuracy: {teacherLocation ? `${teacherLocation.accuracy.toFixed(1)} meters` : 'Not captured yet'}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={captureTeacherLocation} className="rounded-3xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500 transition">{locLoading ? 'Capturing location…' : 'Capture location'}</button>
              <input type="number" min="25" max="300" value={allowedRadius} onChange={(e) => setAllowedRadius(Number(e.target.value))} className="w-28 rounded-3xl border border-slate-700 bg-slate-950 px-3 py-3 text-sm text-white" placeholder="Radius" />
            </div>
          </div>
          {locError && <p className="mt-3 text-sm text-rose-400">{locError}</p>}
        </div>
        {liveSession && (
          <div className="rounded-3xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700 mt-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold">Live Session Active</p>
                <p>PIN: <span className="font-medium">{liveSession.sessionPin}</span></p>
                <p>Ends at: {new Date(liveSession.endsAt).toLocaleTimeString()}</p>
              </div>
              <div className="rounded-3xl bg-white p-3 shadow-sm">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(liveSession.qrToken)}`}
                  alt="Attendance QR Code"
                  className="h-40 w-40"
                />
              </div>
            </div>
            <div className="mt-4 text-slate-600">
              <p className="text-sm">QR Token: <span className="font-medium break-all text-slate-900">{liveSession.qrToken}</span></p>
              <p className="text-sm">Share the QR code and PIN with students in the classroom.</p>
            </div>
          </div>
        )}

        {sessions.length > 0 && (
          <div className="mt-6 rounded-3xl border border-white/10 bg-slate-900/95 p-6 text-slate-200 shadow-2xl shadow-slate-950/20">
            <h2 className="text-lg font-semibold text-white">Active Attendance Sessions</h2>
            <div className="mt-4 space-y-4">
              {sessions.map((session) => (
                <div key={session._id} className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
                  <p className="text-sm text-slate-400">Class: {session.class?.name || 'Unknown'}</p>
                  <p className="mt-2 text-base font-semibold text-white">Subject: {session.subject}</p>
                  <p className="text-sm text-slate-400">Session ID: {session._id}</p>
                  <p className="mt-1 text-sm text-slate-400">Expires: {new Date(session.endsAt).toLocaleTimeString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      {students.length > 0 && (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-100">
              <tr><th className="px-4 py-3 text-left">Roll No</th><th className="px-4 py-3 text-left">Name</th><th className="px-4 py-3">Status</th></tr>
            </thead>
            <tbody>
              {students.map(s => (
                <tr key={s._id} className="border-t">
                  <td className="px-4 py-3">{s.rollNo}</td>
                  <td className="px-4 py-3">{s.user?.name}</td>
                  <td className="px-4 py-3">
                    <select className="border rounded px-2 py-1" value={attendance[s._id]} onChange={e => setAttendance({ ...attendance, [s._id]: e.target.value })}>
                      <option value="present">Present</option>
                      <option value="absent">Absent</option>
                      <option value="late">Late</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-4">
            <button onClick={handleSubmit} className="bg-indigo-600 text-white px-6 py-2 rounded-lg hover:bg-indigo-700">Submit Attendance</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MarkAttendance;
