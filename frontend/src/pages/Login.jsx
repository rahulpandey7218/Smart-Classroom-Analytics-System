import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { toast } from 'react-toastify';
import { Lock, Mail, RefreshCcw, ShieldCheck } from 'lucide-react';

const Login = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const fromPath = location.state?.from?.pathname;
  const roleParam = new URLSearchParams(location.search).get('role');
  const defaultRole = ['student', 'teacher', 'admin'].includes(roleParam) ? roleParam : 'student';
  const [selectedRole, setSelectedRole] = useState(defaultRole);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpRequested, setOtpRequested] = useState(false);
  const { user, loading, login, sendOtp, verifyLogin } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      if (fromPath) {
        navigate(fromPath, { replace: true });
      } else if (user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else if (user.role === 'teacher') {
        navigate('/teacher', { replace: true });
      } else {
        navigate('/student', { replace: true });
      }
    }
  }, [loading, user, navigate, fromPath]);

  const portalCards = [
    { label: 'Admin Portal', role: 'admin' },
    { label: 'Teacher Portal', role: 'teacher' },
    { label: 'Student Portal', role: 'student' }
  ];

  useEffect(() => {
    setSelectedRole(defaultRole);
  }, [defaultRole]);

  useEffect(() => {
    try {
      const storedEmail = localStorage.getItem('rememberedEmail');
      const storedPassword = localStorage.getItem('rememberedPassword');
      if (storedEmail && storedPassword) {
        setEmail(atob(storedEmail));
        setPassword(atob(storedPassword));
        setRememberMe(true);
      }
    } catch {
      localStorage.removeItem('rememberedEmail');
      localStorage.removeItem('rememberedPassword');
    }
  }, []);

  const saveCredentials = (emailValue, passwordValue) => {
    localStorage.setItem('rememberedEmail', btoa(emailValue));
    localStorage.setItem('rememberedPassword', btoa(passwordValue));
  };

  const clearSavedCredentials = () => {
    localStorage.removeItem('rememberedEmail');
    localStorage.removeItem('rememberedPassword');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!otpRequested) {
        const result = await login(email, password, selectedRole);
        if (result.otpRequired) {
          setOtpRequested(true);
          toast.success(result.message || 'OTP sent to your email');
          return;
        }

        if (rememberMe) saveCredentials(email, password);
        else clearSavedCredentials();

        if (result.user?.role === 'admin') navigate('/admin');
        else if (result.user?.role === 'teacher') navigate('/teacher');
        else navigate('/student');
        toast.success('Login successful');
        return;
      }

      const user = await verifyLogin(email, otp, selectedRole);
      if (rememberMe) saveCredentials(email, password);
      else clearSavedCredentials();
      toast.success('Login successful');
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'teacher') navigate('/teacher');
      else navigate('/student');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Login failed');
    }
  };

  const handleResend = async () => {
    try {
      await sendOtp(email);
      toast.success('OTP resent to your email');
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Resend OTP failed');
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.12),_transparent_20%),radial-gradient(circle_at_bottom_right,_rgba(168,85,247,0.14),_transparent_20%),linear-gradient(180deg,_rgb(15_23_42)_0%,_rgb(15_23_42)_100%)] text-white pt-32 pb-16">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-xl space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold uppercase tracking-[0.28em] text-slate-100 ring-1 ring-white/10">
            <ShieldCheck size={16} /> Secure OTP Login
          </span>
          <h1 className="text-5xl font-semibold tracking-tight text-white sm:text-6xl">Premium access for students, teachers and administrators.</h1>
          <p className="max-w-xl text-lg leading-8 text-slate-400">Authenticate with smart OTP verification and instantly access your role-based dashboard in a secure and elegant portal.</p>
          <p className="mt-4 text-sm uppercase tracking-[0.28em] text-indigo-300">Selected portal: {selectedRole === 'admin' ? 'Admin Portal' : selectedRole === 'teacher' ? 'Teacher Portal' : 'Student Portal'}</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {portalCards.map((card) => (
              <Link
                key={card.role}
                to={`/login?role=${card.role}`}
                className={`group rounded-3xl border p-5 text-center transition hover:-translate-y-1 focus:outline-none focus:ring-2 focus:ring-indigo-500 ${selectedRole === card.role ? 'border-indigo-400 bg-indigo-950/90' : 'border-white/10 bg-slate-900/70 hover:border-indigo-400'}`}
              >
                <h3 className="text-lg font-semibold text-white">{card.label}</h3>
                <span className="mt-5 inline-flex rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold text-white">Open {card.label}</span>
              </Link>
            ))}
          </div>
          <div className="flex flex-col gap-4 sm:flex-row">
            <Link to="/register" className="inline-flex items-center justify-center rounded-full bg-indigo-500 px-7 py-3 text-base font-semibold text-white shadow-xl shadow-indigo-700/20 transition hover:bg-indigo-400">Create account</Link>
            <Link to="/" className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-white/5 px-7 py-3 text-base font-semibold text-slate-100 transition hover:bg-white/10">Back to landing</Link>
          </div>
        </div>

        <div className="w-full max-w-xl rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
          <div className="mb-8 flex flex-col justify-between gap-4 rounded-3xl bg-slate-950/70 px-5 py-4 sm:flex-row">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Secure Access</p>
              <p className="mt-2 text-sm text-slate-300">AI-driven authentication for your academy.</p>
              <p className="mt-3 text-lg font-semibold text-white">
                {selectedRole === 'admin' ? 'Admin Sign In' : selectedRole === 'teacher' ? 'Teacher Sign In' : 'Student Sign In'}
              </p>
            </div>
            <div className="rounded-2xl bg-indigo-500/10 px-3 py-2 text-sm text-indigo-300">OTP Verified</div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            {otpRequested && (
              <div className="rounded-3xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-4 text-emerald-200 shadow-inner shadow-black/10">
                <p className="text-sm font-semibold">OTP sent</p>
                <p className="mt-2 text-sm text-slate-300">Please check your email for the verification code.</p>
              </div>
            )}
            <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
              <label className="mb-2 block text-sm text-slate-300">Email</label>
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-slate-400" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)} required disabled={otpRequested} className="w-full bg-transparent text-white outline-none placeholder:text-slate-500" placeholder="example@university.edu" />
              </div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
              <label className="mb-2 block text-sm text-slate-300">Password</label>
              <div className="flex items-center gap-3">
                <Lock size={18} className="text-slate-400" />
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required disabled={otpRequested} className="w-full bg-transparent text-white outline-none placeholder:text-slate-500" placeholder="Enter your password" />
              </div>
            </div>
            {otpRequested && (
              <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
                <label className="mb-2 block text-sm text-slate-300">One-time Password</label>
                <input type="text" value={otp} onChange={e => setOtp(e.target.value)} required className="w-full rounded-xl border border-white/10 bg-slate-950/90 px-4 py-3 text-white outline-none placeholder:text-slate-500" placeholder="Enter OTP" />
              </div>
            )}
            <div className="flex flex-col gap-3 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-600 bg-slate-800 text-indigo-500"
                />
                Remember me
              </label>
              <Link to="/forgot-password" className="text-indigo-300 hover:text-white transition">Forgot password?</Link>
            </div>
            <button type="submit" className="inline-flex w-full items-center justify-center gap-2 rounded-3xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5">
              {otpRequested ? 'Verify OTP & Login' : 'Sign In'}
            </button>
            {otpRequested && (
              <button type="button" onClick={handleResend} className="inline-flex w-full items-center justify-center gap-2 rounded-3xl border border-white/10 bg-slate-950/80 px-5 py-4 text-base font-semibold text-slate-100 hover:bg-slate-900 transition">
                <RefreshCcw size={18} /> Resend OTP
              </button>
            )}
          </form>
          <div className="mt-8 grid gap-4">
            <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 text-sm text-slate-400">
              <p className="font-medium text-slate-100">Pro tip</p>
              <p className="mt-3">Use your institutional email for faster verification and secure access across all education dashboards.</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-indigo-500/10 p-6 text-sm text-slate-100">
              <p className="font-medium text-white">Seeded demo credentials</p>
              <p className="mt-3 text-slate-200">Use these pre-seeded accounts to sign in quickly:</p>
              <ul className="mt-3 space-y-2 text-slate-200">
                <li><strong>Admin:</strong> admin1@gmail.com / 123456789</li>
                <li><strong>Teacher:</strong> teacher1@gmail.com / 123456789</li>
                <li><strong>Student:</strong> student1@gmail.com / 123456789</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
