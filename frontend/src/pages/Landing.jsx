import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { ArrowRight, ShieldCheck, TrendingUp, Sparkles, Users, ClipboardCheck, Cpu, BarChart as AnalyticsBarChart, FileText, Clock3, Award } from 'lucide-react';

const featureCards = [
  { title: 'AI Performance Prediction', description: 'Predict learner success with intelligent models.', icon: <Cpu size={24} /> },
  { title: 'Classroom Analytics', description: 'Monitor real-time usage and dynamics across classes.', icon: <AnalyticsBarChart size={24} /> },
  { title: 'Student Engagement Tracking', description: 'Measure in-class participation and engagement signals.', icon: <Sparkles size={24} /> },
  { title: 'Assignment Management', description: 'Create, assign, grade and review tasks in one place.', icon: <FileText size={24} /> },
  { title: 'Weak Student Detection', description: 'Spot at-risk learners early and personalize support.', icon: <ShieldCheck size={24} /> }
];

const trustValues = [
  { label: 'Students', value: 10000 },
  { label: 'Teachers', value: 520 },
  { label: 'Smart Classrooms', value: 150 },
  { label: 'Assignments', value: 200000 },
  { label: 'Accuracy', value: 99.9 }
];

const attendanceData = [
  { name: 'Jan', value: 62 },
  { name: 'Feb', value: 68 },
  { name: 'Mar', value: 74 },
  { name: 'Apr', value: 79 },
  { name: 'May', value: 86 },
  { name: 'Jun', value: 90 }
];

const performanceData = [
  { name: 'Week 1', score: 78 },
  { name: 'Week 2', score: 81 },
  { name: 'Week 3', score: 85 },
  { name: 'Week 4', score: 88 },
  { name: 'Week 5', score: 92 }
];

const utilizationData = [
  { name: 'Class A', value: 82 },
  { name: 'Class B', value: 74 },
  { name: 'Class C', value: 91 },
  { name: 'Class D', value: 68 }
];

const testimonials = [
  { role: 'Teacher', name: 'Dr. Maya Singh', quote: 'The predictive analytics engine transformed how I support students and plan lessons.', company: 'Elite University' },
  { role: 'Student', name: 'Rohan Mehta', quote: 'I can see my progress in real time and know exactly where to improve.', company: 'Tech Institute' },
  { role: 'Institution', name: 'Harmony Education', quote: 'SmartClass Analytics brought measurable efficiency and engagement to our campus.', company: 'Harmony Education' }
];

const faqItems = [
  { question: 'How does attendance tracking work?', answer: 'The platform integrates attendance capture with AI-driven checks, automatically recording presence and participation for every class.' },
  { question: 'Is data secure?', answer: 'Yes. We use enterprise-grade encryption, secure authentication and role-based access controls to protect student and institutional data.' },
  { question: 'Can institutions customize dashboards?', answer: 'Absolutely. Each dashboard is fully configurable for administrators, teachers and students with custom widgets and analytics views.' },
  { question: 'How accurate is the analytics engine?', answer: 'Our models deliver 99.9% accuracy in attendance and performance prediction using rich behavioral and academic signals.' },
  { question: 'Does it support report exports?', answer: 'Yes. Generate PDF and Excel reports with insights, analytics summaries and performance tracking for administrators and teachers.' }
];

const roleCards = [
  { name: 'Student Portal', highlights: ['Assignments', 'Reports', 'Progress Tracking'] },
  { name: 'Teacher Portal', highlights: ['Class Management', 'Student Analytics', 'Reports'] },
  { name: 'Admin Portal', highlights: ['Institution Analytics', 'User Management', 'Reports', 'AI Insights'] }
];

const aiCards = [
  { title: 'Weak Student Detection', description: 'Identify and support at-risk learners earlier.', icon: <ShieldCheck size={26} /> },
  { title: 'Performance Prediction', description: 'Predict academic outcomes with AI-powered models.', icon: <TrendingUp size={26} /> },
  { title: 'Learning Pattern Analysis', description: 'Understand individual student behavior across subjects.', icon: <Users size={26} /> },
  { title: 'Engagement Detection', description: 'Detect engagement drops and recommend interventions.', icon: <Sparkles size={26} /> },
  { title: 'Risk Identification', description: 'Surface risk signals and recommend proactive steps.', icon: <Award size={26} /> }
];

const Landing = () => {
  const [counts, setCounts] = useState({ students: 0, teachers: 0, classrooms: 0, records: 0, accuracy: 0 });
  const [activeTestimonial, setActiveTestimonial] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveTestimonial(prev => (prev + 1) % testimonials.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const start = performance.now();
    const duration = 1400;
    const step = (timestamp) => {
      const progress = Math.min((timestamp - start) / duration, 1);
      setCounts({
        students: Math.round(10000 * progress),
        teachers: Math.round(520 * progress),
        classrooms: Math.round(150 * progress),
        records: Math.round(1000000 * progress),
        accuracy: Number((99.9 * progress).toFixed(1))
      });
      if (progress < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, []);

  const featureList = useMemo(() => featureCards.map((feature, index) => ({ ...feature, delay: index * 0.06 })), []);

  return (
    <div className="relative overflow-hidden bg-slate-950 text-slate-100">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.28),_transparent_35%),radial-gradient(circle_at_80%_20%,_rgba(16,185,129,0.18),_transparent_20%),linear-gradient(180deg,_rgba(15,23,42,0.88),_rgba(15,23,42,0.95))]" />
      <div className="relative mx-auto max-w-7xl px-6 pb-20 pt-32 lg:pt-36">
        <section id="home" className="scroll-mt-28 relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-950/85 px-6 py-16 shadow-2xl shadow-slate-950/40 backdrop-blur-xl lg:px-12">
          <div className="absolute -right-16 top-10 hidden h-60 w-60 rounded-full bg-indigo-500/10 blur-3xl xl:block" />
          <div className="absolute left-14 top-24 hidden h-48 w-48 rounded-full bg-cyan-500/10 blur-3xl xl:block" />
          <div className="grid gap-12 lg:grid-cols-[1.05fr_0.95fr] items-center">
            <div>
              <p className="inline-flex rounded-full bg-indigo-600/15 px-4 py-2 text-sm font-semibold uppercase tracking-[0.24em] text-indigo-200">AI-Powered Premium SaaS</p>
              <h1 className="mt-8 max-w-3xl text-5xl font-semibold tracking-tight text-white sm:text-6xl">Transform Traditional Classrooms into Intelligent Learning Environments</h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">AI-powered classroom analytics that helps institutions track attendance, analyze student performance, measure engagement, identify at-risk students, and improve learning outcomes through real-time insights.</p>
              <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
                <Link to="/register" className="inline-flex items-center justify-center rounded-full bg-indigo-500 px-8 py-3 text-base font-semibold text-white shadow-xl shadow-indigo-600/20 transition hover:-translate-y-0.5 hover:bg-indigo-400">Get Started <ArrowRight className="ml-3" /></Link>
                <a href="#analytics" className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-white/5 px-8 py-3 text-base font-semibold text-slate-100 transition hover:bg-white/10">Watch Demo</a>
              </div>
              <div className="mt-12 grid gap-4 sm:grid-cols-2">
                {['Assignment Tracking', 'AI Predictions', 'Classroom Utilization', 'Performance Insights'].map((item, index) => (
                  <div key={item} className="group rounded-3xl border border-white/10 bg-white/5 p-5 shadow-xl shadow-black/10 transition hover:-translate-y-1">
                    <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Live</p>
                    <h3 className="mt-3 text-lg font-semibold text-white">{item}</h3>
                    <p className="mt-2 text-slate-400">Realtime analytics and predictive recommendations.</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 rounded-[2rem] border border-white/10 bg-gradient-to-br from-slate-900/80 via-slate-950/70 to-slate-900/70 blur-3xl" />
              <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/90 p-6 shadow-2xl shadow-slate-950/40">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Dashboard Preview</p>
                    <h2 className="mt-3 text-2xl font-semibold text-white">SmartClass Insight</h2>
                  </div>
                  <div className="rounded-2xl bg-slate-800/70 px-3 py-2 text-sm text-slate-300">Live</div>
                </div>
                <div className="mt-8 grid gap-4">
                  <div className="rounded-3xl bg-slate-950/80 p-4 shadow-inner shadow-black/10">
                    <div className="flex items-center justify-between text-sm text-slate-400">
                      <span>Assignments</span><span>+8.5%</span>
                    </div>
                    <div className="mt-4 h-24 rounded-3xl bg-gradient-to-br from-indigo-600/20 to-cyan-500/20 p-4">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={performanceData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                          <defs>
                            <linearGradient id="assignmentGradient" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#818CF8" stopOpacity={0.9} />
                              <stop offset="100%" stopColor="#22D3EE" stopOpacity={0.1} />
                            </linearGradient>
                          </defs>
                          <Area type="monotone" dataKey="score" stroke="#A5B4FC" strokeWidth={3} fill="url(#assignmentGradient)" />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-3xl bg-slate-950/80 p-4 shadow-inner shadow-black/10">
                      <p className="text-sm text-slate-400">Engagement</p>
                      <p className="mt-3 text-3xl font-semibold text-white">92%</p>
                    </div>
                    <div className="rounded-3xl bg-slate-950/80 p-4 shadow-inner shadow-black/10">
                      <p className="text-sm text-slate-400">AI Risk Alerts</p>
                      <p className="mt-3 text-3xl font-semibold text-white">18</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-28 mt-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-indigo-400">Trusted by Institutions Worldwide</p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white">A platform built for modern education ecosystems.</h2>
            <p className="mt-4 text-slate-400">Bring data, analytics, and AI together to support educators, students, and administrators with an intelligent learning environment.</p>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {trustValues.map((item, index) => (
              <div key={item.label} className="rounded-3xl border border-white/10 bg-white/5 p-6 text-center backdrop-blur-xl">
                <p className="text-4xl font-semibold text-white">{item.label === 'Accuracy' ? `${counts.accuracy}%` : item.label === 'Attendance Records' ? `${counts.records.toLocaleString()}` : item.label === 'Smart Classrooms' ? counts.classrooms : item.label === 'Students' ? counts.students.toLocaleString() : counts.teachers}</p>
                <p className="mt-3 text-sm uppercase tracking-[0.24em] text-slate-400">{item.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="analytics" className="scroll-mt-28 mt-28">
          <div className="grid gap-10 lg:grid-cols-[1fr_0.9fr]">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-indigo-400">Feature Showcase</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white">Intelligent, interactive features designed for scalability.</h2>
              <p className="mt-4 text-slate-400 max-w-2xl">Each feature is constructed to deliver enterprise-grade reliability, secure workflows and AI-driven insights across every classroom experience.</p>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              {featureList.map((feature, index) => (
                <div key={feature.title} className="group rounded-[2rem] border border-white/10 bg-slate-900/80 p-6 shadow-xl shadow-black/20 transition hover:-translate-y-1">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-300">{feature.icon}</div>
                  <h3 className="mt-5 text-xl font-semibold text-white">{feature.title}</h3>
                  <p className="mt-3 text-slate-400">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-28 rounded-[2rem] border border-white/10 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/40">
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-indigo-400">Analytics Experience</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white">Analytics that feel premium and instantly actionable.</h2>
              <p className="mt-4 text-slate-400 max-w-xl">Explore assignment completion, performance trends, classroom utilization and AI predictions in interactive charts built for decision makers.</p>
            </div>
            <div className="grid gap-6">
              <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/70 p-5 shadow-inner shadow-black/20">
                <div className="mb-5 flex items-center justify-between text-sm text-slate-400">
                  <span>Assignment Completion</span>
                  <span className="text-white">+15%</span>
                </div>
                <div className="h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={performanceData} margin={{ top: 8, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid stroke='rgba(148,163,184,0.12)' strokeDasharray='3 3' />
                      <XAxis dataKey='name' tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(148,163,184,0.18)' }} />
                      <Line type='monotone' dataKey='score' stroke='#818CF8' strokeWidth={3} dot={{ r: 0 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/70 p-5 shadow-inner shadow-black/20">
                  <div className="flex items-center justify-between text-sm text-slate-400">
                    <span>Performance</span>
                    <span className="text-white">A+</span>
                  </div>
                  <div className="mt-4 h-40">
                    <ResponsiveContainer width="100%" height='100%'>
                      <AreaChart data={performanceData} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="perfGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#38bdf8" stopOpacity={0.7} />
                            <stop offset="100%" stopColor="#0f172a" stopOpacity={0.1} />
                          </linearGradient>
                        </defs>
                        <Area type='monotone' dataKey='score' stroke='#38bdf8' strokeWidth={3} fill='url(#perfGrad)' />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div className="rounded-[1.75rem] border border-white/10 bg-slate-950/70 p-5 shadow-inner shadow-black/20">
                  <div className="flex items-center justify-between text-sm text-slate-400">
                    <span>Utilization</span>
                    <span className="text-white">89%</span>
                  </div>
                  <div className="mt-4 h-40">
                    <ResponsiveContainer width="100%" height='100%'>
                      <BarChart data={utilizationData} margin={{ top: 0, right: -10, left: -10, bottom: 0 }}>
                        <CartesianGrid stroke='rgba(148,163,184,0.12)' vertical={false} />
                        <XAxis dataKey='name' tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ background: '#0f172a', border: '1px solid rgba(148,163,184,0.18)' }} />
                        <Bar dataKey='value' fill='#A5B4FC' radius={[12, 12, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="solutions" className="scroll-mt-28 mt-28">
          <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-indigo-400">How It Works</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white">A seamless workflow from data capture to improvement.</h2>
              <p className="mt-4 text-slate-400 max-w-2xl">Our platform collects learning data, analyzes it with AI, and surfaces clear insights for every role in the ecosystem.</p>
            </div>
            <div className="grid gap-4">
              {['Student Activity Collection','Assignment Tracking','Assignment & Quiz Analysis','AI Analytics Processing','Insight Generation','Performance Improvement'].map((text, index) => (
                <div key={text} className="group rounded-[2rem] border border-white/10 bg-slate-900/85 p-6 shadow-xl shadow-black/20 hover:-translate-y-1 transition">
                  <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-indigo-500/10 text-indigo-200">{index + 1}</div>
                  <h3 className="mt-4 text-xl font-semibold text-white">{text}</h3>
                  <p className="mt-3 text-slate-400">{index === 0 ? 'Collect classroom and student activity from assignments and engagement signals.' : index === 1 ? 'Track assignments with robust automation and visibility.' : index === 2 ? 'Analyze assignments, quizzes and tasks with learning quality metrics.' : index === 3 ? 'Run AI analytics on engagement, and performance streams.' : index === 4 ? 'Deliver key insights with recommendations and risk signals.' : 'Drive performance uplift with targeted learning plans.'}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-28 rounded-[2rem] border border-white/10 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/40">
          <div className="grid gap-10 lg:grid-cols-3">
            {roleCards.map((role, index) => (
              <Link key={role.name} to={`/register?role=${role.name.toLowerCase().split(' ')[0]}`} className="rounded-[2rem] border border-white/10 bg-slate-950/80 p-6 shadow-xl shadow-black/15 transition hover:-translate-y-1 hover:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-white">{role.name}</h3>
                  <span className="rounded-full bg-indigo-500/15 px-3 py-1 text-xs uppercase tracking-[0.24em] text-indigo-300">Portal</span>
                </div>
                <div className="mt-10 flex justify-center">
                  <span className="inline-flex items-center justify-center rounded-full bg-indigo-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-400">Open {role.name}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-28">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-indigo-400">AI Features</p>
            <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white">Advanced AI built for learning intelligence.</h2>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {aiCards.map((card, index) => (
              <div key={card.title} className="group rounded-[2rem] border border-white/10 bg-slate-900/90 p-6 shadow-xl shadow-black/20 hover:-translate-y-1 transition">
                <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-indigo-500/10 text-indigo-300">{card.icon}</div>
                <h3 className="mt-5 text-xl font-semibold text-white">{card.title}</h3>
                <p className="mt-3 text-slate-400">{card.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="scroll-mt-28 mt-28" id="about">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_0.9fr] items-center">
            <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-8 shadow-2xl shadow-slate-950/40">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-indigo-400">Testimonials</p>
              <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white">What the community says.</h2>
              <div className="mt-8 rounded-[2rem] border border-white/10 bg-slate-950/85 p-7">
                <p className="text-sm text-indigo-300 uppercase tracking-[0.28em]">{testimonials[activeTestimonial].role}</p>
                <p className="mt-4 text-2xl font-semibold text-white">“{testimonials[activeTestimonial].quote}”</p>
                <p className="mt-6 text-slate-400">{testimonials[activeTestimonial].name} · {testimonials[activeTestimonial].company}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  {testimonials.map((_, index) => (
                    <button key={index} onClick={() => setActiveTestimonial(index)} className={`h-2.5 w-11 rounded-full transition ${activeTestimonial === index ? 'bg-indigo-400' : 'bg-white/20 hover:bg-white/35'}`}></button>
                  ))}
                </div>
              </div>
            </div>
            <div className="rounded-[2rem] border border-white/10 bg-slate-950/90 p-8 shadow-2xl shadow-slate-950/40">
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-indigo-400">Frequently Asked Questions</p>
              <div className="mt-8 space-y-3">
                {faqItems.map((item, index) => (
                  <div key={item.question} className="overflow-hidden rounded-[1.75rem] border border-white/10 bg-slate-900/80 transition">
                    <button type="button" onClick={() => setOpenFaq(index)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-slate-100">
                      <span>{item.question}</span>
                      <span className="text-indigo-400">{openFaq === index ? '-' : '+'}</span>
                    </button>
                    {openFaq === index && <div className="border-t border-white/10 px-5 py-4 text-slate-400">{item.answer}</div>}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="scroll-mt-28 mt-28 rounded-[2rem] border border-white/10 bg-gradient-to-br from-indigo-900/90 via-slate-950/90 to-slate-900/95 p-12 text-center shadow-2xl shadow-slate-950/50" id="contact">
          <p className="text-sm font-semibold uppercase tracking-[0.35em] text-cyan-300">Ready to build the future of education?</p>
          <h2 className="mt-4 text-4xl font-semibold tracking-tight text-white">Launch your AI-powered classroom transformation today.</h2>
          <p className="mx-auto mt-4 max-w-2xl text-slate-300">From attendance automation to predictive performance insights, SmartClass Analytics delivers the premium experience for top institutions and enterprise learning organizations.</p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
            <Link to="/register" className="inline-flex items-center justify-center rounded-full bg-white px-8 py-4 text-base font-semibold text-slate-950 shadow-xl shadow-white/10 transition hover:bg-slate-100">Start Free Trial</Link>
            <a href="mailto:contact@smartclassanalytics.com" className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/5 px-8 py-4 text-base font-semibold text-white transition hover:bg-white/10">Request Demo</a>
          </div>
        </section>

        <footer className="mt-20 border-t border-white/10 pt-10 text-slate-400">
          <div className="grid gap-8 xl:grid-cols-[1.2fr_0.8fr_0.8fr_0.8fr]">
            <div>
              <p className="text-xl font-semibold text-white">SmartClass Analytics</p>
              <p className="mt-4 max-w-md">AI-Powered Smart Classroom Analytics & Student Performance Monitoring System for modern institutions.</p>
            </div>
            <div>
              <p className="font-semibold text-white">Product</p>
              <div className="mt-4 space-y-3 text-sm">
                <a href="#features" className="block hover:text-white transition">Features</a>
                <a href="#analytics" className="block hover:text-white transition">Analytics</a>
                <a href="#solutions" className="block hover:text-white transition">Solutions</a>
              </div>
            </div>
            <div>
              <p className="font-semibold text-white">Company</p>
              <div className="mt-4 space-y-3 text-sm">
                <a href="#about" className="block hover:text-white transition">About</a>
                <a href="#contact" className="block hover:text-white transition">Contact</a>
                <a href="/privacy" className="block hover:text-white transition">Privacy Policy</a>
              </div>
            </div>
            <div>
              <p className="font-semibold text-white">Connect</p>
              <div className="mt-4 flex flex-wrap gap-3 text-sm text-slate-400">
                <a href="https://www.linkedin.com" target="_blank" rel="noreferrer" className="rounded-full border border-white/10 px-4 py-2 hover:border-indigo-400 transition">LinkedIn</a>
                <a href="https://www.twitter.com" target="_blank" rel="noreferrer" className="rounded-full border border-white/10 px-4 py-2 hover:border-indigo-400 transition">Twitter</a>
              </div>
            </div>
          </div>
          <p className="mt-10 text-center text-sm text-slate-500">© 2026 SmartClass Analytics. Built for premium education experiences.</p>
        </footer>
      </div>
    </div>
  );
};

export default Landing;
