import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import API from '../services/api';
import DashboardNotificationBell from '../components/DashboardNotificationBell';
import { useAuth } from '../context/AuthContext.jsx';

const StudentAttendance = () => {
  const [sessions, setSessions] = useState([]);
  const [selectedSessionId, setSelectedSessionId] = useState('');
  const [pin, setPin] = useState('');
  const [qrToken, setQrToken] = useState('');
  const [location, setLocation] = useState(null);
  const [locationError, setLocationError] = useState('');
  const [capturing, setCapturing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [scanResult, setScanResult] = useState('');
  const [scanError, setScanError] = useState('');
  const [cameraError, setCameraError] = useState('');
  const { user, loading } = useAuth();
  const [scanningActive, setScanningActive] = useState(false);
  const [stream, setStream] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  const fetchSessions = async () => {
    try {
      const res = await API.get('/attendance/sessions');
      const activeSessions = Array.isArray(res.data)
        ? res.data.filter((session) => session?.status === 'active' && new Date(session.endsAt) > new Date())
        : [];
      setError('');
      setSessions(activeSessions);
      if (activeSessions.length > 0) {
        setSelectedSessionId(activeSessions[0]._id);
      } else {
        setSelectedSessionId('');
      }
    } catch (err) {
      setError(err.message || 'Unable to load active sessions');
      setSessions([]);
      setSelectedSessionId('');
    }
  };

  useEffect(() => {
    if (!loading && user?.role === 'student') {
      fetchSessions();
      captureLocation();
    }
  }, [loading, user]);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  const stopScanner = () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setScanningActive(false);
  };

  const scanVideoFrame = async () => {
    if (!videoRef.current || !canvasRef.current || !scanningActive || !window.BarcodeDetector) {
      return;
    }

    try {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imageBitmap = await createImageBitmap(canvas);
      const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
      const barcodes = await detector.detect(imageBitmap);

      if (barcodes.length) {
        setQrToken(barcodes[0].rawValue || '');
        setScanResult('QR code scanned successfully.');
        setScanError('');
        stopScanner();
        return;
      }
    } catch (err) {
      setScanError('Unable to scan QR code from camera.');
      stopScanner();
      return;
    }

    requestAnimationFrame(scanVideoFrame);
  };

  const startQrScanner = async () => {
    setScanError('');
    setCameraError('');
    setScanResult('');

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera scanning is not supported in this browser. Please paste the QR token manually.');
      return;
    }
    if (!window.BarcodeDetector) {
      setCameraError('QR scanning is not supported in this browser. Please paste the QR token manually.');
      return;
    }

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setStream(mediaStream);
      setScanningActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play();
          requestAnimationFrame(scanVideoFrame);
        };
      }
    } catch (err) {
      setCameraError(err.message || 'Unable to access camera for QR scanning.');
    }
  };

  const scanQrCode = () => {
    if (scanningActive) {
      stopScanner();
      return;
    }
    startQrScanner();
  };

  const captureLocation = () => {
    if (!navigator.geolocation) {
      setLocationError('Location is not available in your browser.');
      return;
    }

    setCapturing(true);
    setLocationError('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
        setCapturing(false);
      },
      (err) => {
        setCapturing(false);
        setLocationError(err.message || 'Unable to capture location.');
      },
      { enableHighAccuracy: true, timeout: 25000, maximumAge: 0 }
    );
  };

  const handleSubmit = async () => {
    setMessage('');
    setError('');
    if (!selectedSessionId) {
      setError('Select an active attendance session first.');
      return;
    }
    if (!pin && !qrToken) {
      setError('Enter the attendance PIN or paste the QR token.');
      return;
    }
    if (!location) {
      setError('Capture your live location before submitting attendance.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await API.post(`/attendance/sessions/${selectedSessionId}/checkin`, {
        pin: pin.trim() || undefined,
        qrToken: qrToken.trim() || undefined,
        latitude: location.latitude,
        longitude: location.longitude,
        accuracy: location.accuracy,
        deviceInfo: `${navigator.userAgent} | ${navigator.platform}`,
        mockLocationDetected: false
      });
      setMessage(res.data.message || 'Attendance submitted successfully.');
      setError('');
      fetchSessions();
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to mark attendance.');
      setMessage('');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedSession = sessions.find((session) => session._id === selectedSessionId);

  if (loading) {
    return (
      <div className="relative p-6 max-w-6xl mx-auto">
        <div className="rounded-[2rem] border border-white/10 bg-slate-950/95 p-10 text-center shadow-2xl shadow-slate-950/40">
          <h1 className="text-3xl font-bold text-white">Loading Student Attendance</h1>
          <p className="mt-4 text-slate-300">Please wait while we verify your student access.</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'student') {
    return (
      <div className="relative p-6 max-w-6xl mx-auto">
        <div className="rounded-[2rem] border border-white/10 bg-slate-950/95 p-10 text-center shadow-2xl shadow-slate-950/40">
          <h1 className="text-3xl font-bold text-white">Access Restricted</h1>
          <p className="mt-4 text-slate-300">Your current account does not have student access for this attendance page.</p>
          <p className="mt-3 text-slate-400">Please sign in with a student account or use the correct portal.</p>
          <Link to="/login" className="mt-6 inline-flex rounded-3xl bg-indigo-600 px-6 py-3 text-white hover:bg-indigo-500 transition">Go to Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="relative p-6 max-w-6xl mx-auto">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-72 rounded-b-[3rem] bg-gradient-to-b from-sky-500/15 via-slate-950/5 to-transparent blur-3xl" />
      <div className="relative mb-6 rounded-[2rem] border border-white/10 bg-slate-950/95 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-xl">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">Student Attendance</h1>
            <p className="mt-2 text-slate-300">Join a secure session with QR or PIN and live location verification.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <DashboardNotificationBell />
            <Link to="/student" className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 transition">Back to Dashboard</Link>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.7fr_0.3fr]">
        <div className="rounded-[2rem] border border-white/10 bg-slate-950/95 p-6 shadow-2xl shadow-slate-950/40 text-slate-200">
          <div className="grid gap-4 mb-6">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Active Sessions</p>
              <p className="mt-2 text-white">Select the live class session your teacher has started.</p>
            </div>
            {error ? (
              <div className="rounded-3xl bg-rose-500/10 p-4 text-rose-200 border border-rose-500">
                {error}
              </div>
            ) : sessions.length ? (
              <select
                className="w-full rounded-3xl border border-slate-700 bg-slate-900 px-4 py-3 text-slate-100"
                value={selectedSessionId}
                onChange={(e) => setSelectedSessionId(e.target.value)}
              >
                {sessions.map((session) => (
                  <option key={session._id} value={session._id}>
                    {session.subject} · {session.class?.name || 'Class'} · Ends {new Date(session.endsAt).toLocaleTimeString()}
                  </option>
                ))}
              </select>
            ) : (
              <div className="rounded-3xl bg-slate-900/80 p-4 text-slate-300">No active attendance sessions found. Please wait for your teacher to start one.</div>
            )}
          </div>

          {selectedSession ? (
            <div className="rounded-3xl bg-slate-900/80 p-5 border border-slate-700">
              <p className="text-sm uppercase tracking-[0.28em] text-slate-400">Session Details</p>
              <p className="mt-3 text-white font-semibold">{selectedSession.subject}</p>
              <p className="mt-1 text-slate-400">Class: {selectedSession.class?.name || 'N/A'}</p>
              <p className="mt-1 text-slate-400">Session EXPIRES at: {new Date(selectedSession.endsAt).toLocaleTimeString()}</p>
              <p className="mt-1 text-slate-400">Authorized radius: {selectedSession.allowedRadiusMeters || 150} meters</p>
            </div>
          ) : null}

          <div className="mt-6 space-y-4">
            <div className="rounded-3xl bg-slate-900/80 p-5 border border-slate-700">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-semibold text-white">Live QR Camera Scan</p>
                  <p className="mt-2 text-sm text-slate-400">Use your device camera to scan the session QR code in real time.</p>
                </div>
                <button
                  type="button"
                  onClick={scanQrCode}
                  className="rounded-3xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-500 transition"
                >
                  {scanningActive ? 'Stop Scanner' : 'Start Live Scan'}
                </button>
              </div>
              {scanningActive && (
                <div className="mt-4 rounded-3xl overflow-hidden border border-slate-700 bg-black">
                  <video ref={videoRef} className="h-72 w-full object-cover" autoPlay muted playsInline />
                </div>
              )}
              <canvas ref={canvasRef} className="hidden" />
              <input
                type="text"
                value={qrToken}
                onChange={(e) => setQrToken(e.target.value)}
                placeholder="Or paste QR token manually"
                disabled={!selectedSession}
                className={`mt-4 w-full rounded-3xl border border-slate-700 px-4 py-3 text-slate-100 outline-none ${selectedSession ? 'bg-slate-950' : 'bg-slate-800 text-slate-500'}`}
              />
              {scanResult && <p className="mt-3 text-sm text-emerald-300">{scanResult}</p>}
              {(scanError || cameraError) && <p className="mt-3 text-sm text-rose-400">{scanError || cameraError}</p>}
            </div>

            <div className="rounded-3xl bg-slate-900/80 p-5 border border-slate-700">
              <p className="font-semibold text-white">Attendance PIN</p>
              <input
                type="text"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Enter PIN provided by the teacher"
                disabled={!selectedSession}
                className={`mt-4 w-full rounded-3xl border border-slate-700 px-4 py-3 text-slate-100 outline-none ${selectedSession ? 'bg-slate-950' : 'bg-slate-800 text-slate-500'}`}
              />
            </div>

            <div className="rounded-3xl bg-slate-900/80 p-5 border border-slate-700">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-semibold text-white">Live Location Capture</p>
                  <p className="mt-2 text-sm text-slate-400">Your location is required to verify attendance within the classroom geofence.</p>
                </div>
                <button
                  type="button"
                  onClick={captureLocation}
                  disabled={!selectedSession}
                  className={`rounded-3xl px-4 py-3 text-sm font-semibold text-white transition ${selectedSession ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-slate-700 cursor-not-allowed'}`}
                >
                  {capturing ? 'Capturing...' : 'Capture Location'}
                </button>
              </div>
              <div className="mt-4 grid gap-2 text-sm text-slate-300">
                <p>Latitude: {location ? location.latitude.toFixed(6) : '—'}</p>
                <p>Longitude: {location ? location.longitude.toFixed(6) : '—'}</p>
                <p>Accuracy: {location ? `${location.accuracy.toFixed(1)} meters` : '—'}</p>
              </div>
              {locationError && <p className="mt-3 text-sm text-rose-400">{locationError}</p>}
            </div>
          </div>

          <button
            type="button"
            disabled={!selectedSession || submitting}
            onClick={handleSubmit}
            className="mt-6 w-full rounded-3xl bg-gradient-to-r from-cyan-500 to-emerald-500 px-5 py-4 text-base font-semibold text-slate-900 hover:opacity-95 transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Submitting Attendance…' : 'Mark Attendance'}
          </button>
          {!selectedSession && !error && (
            <p className="mt-4 text-sm text-slate-400">You need an active session for your class before attendance can be marked.</p>
          )}

          {message && <div className="mt-4 rounded-3xl bg-emerald-500/10 border border-emerald-500 text-emerald-200 p-4">{message}</div>}
          {error && <div className="mt-4 rounded-3xl bg-rose-500/10 border border-rose-500 text-rose-200 p-4">{error}</div>}
        </div>

        <div className="space-y-6">
          <div className="rounded-[2rem] bg-white p-6 shadow-sm border border-slate-200">
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Why this is secure</p>
            <div className="mt-4 space-y-3 text-slate-700">
              <p>• A valid QR token or PIN is required to complete a session check-in.</p>
              <p>• Your location must be within the authorized classroom radius to be accepted.</p>
              <p>• Devices with mock location or unreliable GPS will be rejected.</p>
              <p>• Suspicious attempts are flagged and sent to admin/teacher dashboards.</p>
            </div>
          </div>

          <div className="rounded-[2rem] bg-slate-900/95 p-6 border border-white/10 shadow-2xl shadow-slate-950/20 text-slate-200">
            <p className="text-sm uppercase tracking-[0.28em] text-slate-400">Active Session Preview</p>
            {selectedSession ? (
              <div className="mt-4 space-y-2 rounded-3xl bg-slate-950/80 p-4 border border-slate-800">
                <p className="text-slate-200"><span className="font-semibold">Teacher:</span> {selectedSession.teacher?.user?.name || selectedSession.teacher?.name || 'Assigned Teacher'}</p>
                <p className="text-slate-400"><span className="font-semibold">Subject:</span> {selectedSession.subject}</p>
                <p className="text-slate-400"><span className="font-semibold">Ends at:</span> {new Date(selectedSession.endsAt).toLocaleTimeString()}</p>
                <p className="text-slate-400"><span className="font-semibold">Allowed radius:</span> {selectedSession.allowedRadiusMeters || 150} meters</p>
              </div>
            ) : (
              <p className="mt-4 text-slate-400">Waiting for a teacher to start a secure attendance session for your class.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentAttendance;
