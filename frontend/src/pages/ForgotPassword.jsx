import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { toast } from 'react-toastify';
import { Lock, Mail, ShieldCheck } from 'lucide-react';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [otpRequested, setOtpRequested] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { forgotPassword, resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (!otpRequested) {
        await forgotPassword(email);
        setOtpRequested(true);
        toast.success('Password reset OTP sent to your email');
      } else {
        await resetPassword(email, otp, password);
        toast.success('Password reset successful. Please sign in.');
        navigate('/login');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to reset password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(14,165,233,0.16),_transparent_15%),radial-gradient(circle_at_bottom_right,_rgba(168,85,247,0.14),_transparent_20%),linear-gradient(180deg,_rgb(15_23_42)_0%,_rgb(15_23_42)_100%)] text-white pt-28 pb-16">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-10 px-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold uppercase tracking-[0.28em] text-slate-100 ring-1 ring-white/10">
            <ShieldCheck size={16} /> Recover access securely
          </span>
          <h1 className="text-5xl font-semibold tracking-tight text-white sm:text-6xl">Reset your password safely.</h1>
          <p className="max-w-xl text-lg leading-8 text-slate-400">Enter your registered email to receive a one-time recovery code. Then set a new secure password and continue smoothly.</p>
          <Link to="/login" className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 px-7 py-3 text-base font-semibold text-slate-100 transition hover:bg-white/10">Back to login</Link>
        </div>

        <div className="w-full max-w-xl rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-slate-950/30 backdrop-blur-xl">
          <div className="mb-8 flex flex-col gap-4 rounded-3xl bg-slate-950/70 px-5 py-4">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-slate-400">Forgot Password</p>
              <p className="mt-2 text-sm text-slate-300">Reset using an OTP delivered to your email.</p>
            </div>
            {otpRequested && (
              <div className="rounded-2xl bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">OTP sent. Use it with your new password.</div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
              <label className="mb-2 block text-sm text-slate-300">Email</label>
              <div className="flex items-center gap-3">
                <Mail size={18} className="text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={otpRequested}
                  className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
                  placeholder="your.email@domain.com"
                />
              </div>
            </div>

            {otpRequested && (
              <>
                <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
                  <label className="mb-2 block text-sm text-slate-300">OTP Code</label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                    className="w-full rounded-xl border border-white/10 bg-slate-950/90 px-4 py-3 text-white outline-none placeholder:text-slate-500"
                    placeholder="123456"
                  />
                </div>
                <div className="rounded-3xl border border-white/10 bg-slate-950/80 px-4 py-4 shadow-inner shadow-black/20">
                  <label className="mb-2 block text-sm text-slate-300">New Password</label>
                  <div className="flex items-center gap-3">
                    <Lock size={18} className="text-slate-400" />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
                      placeholder="Create a new password"
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-3xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 py-4 text-base font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {otpRequested ? 'Reset Password' : 'Send Reset Link'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
