import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-toastify';
import { User, Mail, Lock, Sparkles, RefreshCcw } from 'lucide-react';

const Register = () => {
  const location = useLocation();
  const roleParam = new URLSearchParams(location.search).get('role');
  const defaultRole = ['student', 'teacher', 'admin'].includes(roleParam) ? roleParam : 'student';
  const portalCards = [
    { title: 'Student Portal', role: 'student' },
    { title: 'Teacher Portal', role: 'teacher' },
    { title: 'Admin Portal', role: 'admin' }
  ];
  const [form, setForm] = useState({ name: '', email: '', password: '', role: defaultRole, rollNo: '', employeeId: '', semester: '', department: '', section: '', phone: '' });
  const [useCustomSection, setUseCustomSection] = useState(false);
  const [otp, setOtp] = useState('');
  const [otpRequested, setOtpRequested] = useState(false);
  const { user, loading, register, sendOtp, verifyOtp } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      if (user.role === 'admin') navigate('/admin', { replace: true });
      else if (user.role === 'teacher') navigate('/teacher', { replace: true });
      else navigate('/student', { replace: true });
    }
  }, [loading, user, navigate]);

  useEffect(() => {
    setForm(prev => ({ ...prev, role: defaultRole }));
  }, [defaultRole]);

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (!otpRequested) {
        await register(form);
        setOtpRequested(true);
        toast.success('OTP sent to your email');
        return;
      }

      const user = await verifyOtp(form.email, otp);
      toast.success('Signed up successfully');
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'teacher') navigate('/teacher');
      else navigate('/student');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  const handleResend = async () => {
    try {
      await sendOtp(form.email);
      toast.success('OTP resent to your email');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Resend OTP failed');
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.18),_transparent_15%),radial-gradient(circle_at_bottom_right,_rgba(14,165,233,0.12),_transparent_20%),linear-gradient(180deg,_rgb(15_23_42)_0%,_rgb(15_23_42)_100%)] text-white pt-32 pb-16">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-10 px-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-slate-950/80 p-10 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
          <span className="inline-flex items-center gap-3 rounded-full bg-indigo-500/15 px-4 py-2 text-sm font-semibold uppercase tracking-[0.28em] text-indigo-200"><Sparkles size={18} /> Premium Education Platform</span>
          <h1 className="mt-8 text-5xl font-semibold tracking-tight text-white sm:text-6xl">Build the future of smart education with secure OTP registration.</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">Register your institution, team or student account and unlock role-based dashboards powered by AI analytics.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {portalCards.map((card) => (
              <Link key={card.title} to={`/register?role=${card.role}`} className="group rounded-3xl border border-white/10 bg-slate-900/70 p-5 text-center transition hover:-translate-y-1 hover:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <h3 className="text-lg font-semibold text-white">{card.title}</h3>
                <span className="mt-5 inline-flex rounded-full bg-indigo-500 px-4 py-2 text-sm font-semibold text-white">Open {card.title}</span>
              </Link>
            ))}
          </div>
          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Link to="/login" className="inline-flex items-center justify-center rounded-full bg-white/10 px-7 py-3 text-base font-semibold text-white transition hover:bg-white/20">Login instead</Link>
            <Link to="/" className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-7 py-3 text-base font-semibold text-white transition hover:bg-white/15">Back to landing</Link>
          </div>
        </div>

        <div className="w-full max-w-xl rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
          <div className="mb-8 rounded-[1.75rem] bg-slate-950/80 px-6 py-5">
            <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Register</p>
            <p className="mt-3 text-2xl font-semibold text-white">{form.role === 'admin' ? 'Admin Sign Up' : form.role === 'teacher' ? 'Teacher Sign Up' : 'Student Sign Up'}</p>
            <p className="mt-2 text-sm text-slate-300">{form.role === 'admin' ? 'Authorized admin emails only.' : form.role === 'teacher' ? 'Authorized teacher emails only.' : 'Open sign-up for students.'}</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-5">
            {otpRequested && (
              <div className="rounded-3xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-4 text-emerald-200 shadow-inner shadow-black/10">
                <p className="text-sm font-semibold">OTP sent</p>
                <p className="mt-2 text-sm text-slate-300">Check your email and enter the code to complete sign up.</p>
              </div>
            )}
            <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
              <label className="mb-2 block text-sm text-slate-300">Full Name</label>
              <div className="flex items-center gap-3">
                <User size={18} className="text-slate-400" />
                <input name="name" value={form.name} onChange={handleChange} required disabled={otpRequested} className="w-full bg-transparent text-white outline-none placeholder:text-slate-500" placeholder="Your full name" />
              </div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
              <label className="mb-2 block text-sm text-slate-300">Email</label>
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-slate-400" />
                <input name="email" type="email" value={form.email} onChange={handleChange} required disabled={otpRequested} className="w-full bg-transparent text-white outline-none placeholder:text-slate-500" placeholder="institution@domain.com" />
              </div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
              <label className="mb-2 block text-sm text-slate-300">Password</label>
              <div className="flex items-center gap-3">
                <Lock size={18} className="text-slate-400" />
                <input name="password" type="password" value={form.password} onChange={handleChange} required disabled={otpRequested} className="w-full bg-transparent text-white outline-none placeholder:text-slate-500" placeholder="Create secure password" />
              </div>
            </div>
            <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
              <label className="mb-2 block text-sm text-slate-300">Role</label>
              <select name="role" value={form.role} onChange={handleChange} required disabled={true} className="w-full bg-transparent text-white outline-none placeholder:text-slate-500">
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
              </select>
              <p className="mt-2 text-xs text-rose-300">Role is fixed for this portal signup.</p>
            </div>
            {form.role === 'student' && (
              <>
                <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
                  <label className="mb-2 block text-sm text-slate-300">Phone Number</label>
                  <input name="phone" value={form.phone} onChange={handleChange} required disabled={otpRequested} className="w-full bg-transparent text-white outline-none placeholder:text-slate-500" placeholder="Your phone number" />
                </div>
                <div className="grid gap-5 sm:grid-cols-3">
                  <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
                    <label className="mb-2 block text-sm text-slate-300">Roll Number</label>
                    <input name="rollNo" value={form.rollNo} onChange={handleChange} required disabled={otpRequested} className="w-full bg-transparent text-white outline-none placeholder:text-slate-500" placeholder="Roll number" />
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
                    <label className="mb-2 block text-sm text-slate-300">Semester</label>
                    <input name="semester" type="number" value={form.semester} onChange={handleChange} required disabled={otpRequested} className="w-full bg-transparent text-white outline-none placeholder:text-slate-500" placeholder="1" />
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
                    <label className="mb-2 block text-sm text-slate-300">Section</label>
                    <div className="flex flex-col gap-2">
                      {!useCustomSection ? (
                        <select 
                          value={['A', 'B', 'C', 'D'].includes(form.section) ? form.section : ''} 
                          onChange={(e) => {
                            if (e.target.value === '') {
                              setForm({ ...form, section: '' });
                            } else if (e.target.value === 'custom') {
                              setUseCustomSection(true);
                              setForm({ ...form, section: '' });
                            } else {
                              setForm({ ...form, section: e.target.value });
                            }
                          }} 
                          disabled={otpRequested} 
                          className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
                        >
                          <option value="">Select section</option>
                          <option value="A">A</option>
                          <option value="B">B</option>
                          <option value="C">C</option>
                          <option value="D">D</option>
                          <option value="custom">Custom (type manually)</option>
                        </select>
                      ) : null}

                      {useCustomSection || !['A', 'B', 'C', 'D', ''].includes(form.section) ? (
                        <div className="flex gap-2">
                          <input 
                            name="section" 
                            value={form.section} 
                            onChange={handleChange} 
                            placeholder="Enter custom section (e.g., E, 1A, 101)" 
                            required 
                            disabled={otpRequested} 
                            className="flex-1 bg-slate-900/50 border border-white/10 rounded-xl px-3 py-2 text-white outline-none" 
                          />
                          {useCustomSection && (
                            <button
                              type="button"
                              onClick={() => {
                                setUseCustomSection(false);
                                setForm({ ...form, section: '' });
                              }}
                              disabled={otpRequested}
                              className="rounded-xl bg-white/10 px-3 py-2 text-sm font-semibold text-white hover:bg-white/20 transition"
                            >
                              Use List
                            </button>
                          )}
                        </div>
                      ) : null}
                    </div>
                  </div>
                </div>
              </>
            )}
            {form.role === 'teacher' && (
              <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
                <label className="mb-2 block text-sm text-slate-300">Employee ID</label>
                <input name="employeeId" value={form.employeeId} onChange={handleChange} required disabled={otpRequested} className="w-full bg-transparent text-white outline-none placeholder:text-slate-500" placeholder="Employee ID" />
              </div>
            )}
            <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
              <label className="mb-2 block text-sm text-slate-300">Department</label>
              <input name="department" value={form.department} onChange={handleChange} required disabled={otpRequested} className="w-full bg-transparent text-white outline-none placeholder:text-slate-500" placeholder="Department" />
            </div>
            {otpRequested && (
              <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
                <label className="mb-2 block text-sm text-slate-300">OTP Code</label>
                <input name="otp" type="text" value={otp} onChange={e => setOtp(e.target.value)} required className="w-full rounded-xl border border-white/10 bg-slate-950/90 px-4 py-3 text-white outline-none placeholder:text-slate-500" placeholder="Enter OTP" />
              </div>
            )}
            <button type="submit" className="w-full rounded-3xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-4 text-base font-semibold text-white shadow-xl shadow-indigo-500/20 transition hover:-translate-y-0.5">
              {otpRequested ? 'Verify OTP & Sign Up' : 'Sign Up'}
            </button>
            {otpRequested && (
              <button type="button" onClick={handleResend} className="w-full rounded-3xl border border-white/10 bg-slate-950/90 px-5 py-4 text-base font-semibold text-white transition hover:bg-slate-900/80">
                <RefreshCcw size={18} className="mr-2 inline" /> Resend OTP
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
