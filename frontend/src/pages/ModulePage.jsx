import { useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { ArrowRight, Brain, Send } from 'lucide-react';
import {
  academicTimeline,
  aiInsights,
  alerts,
  allModules,
  campusMetrics,
  classroomHeatmap,
  departmentMetrics,
  facultyMetrics,
  moodAnalytics,
  recommendations,
  students,
  subjectDifficulty,
  trendSeries,
} from '../data/academicIntelligence';
import { EmptyState, MetricCard, PageHeader, Panel, ProgressBar, StatusBadge } from '../components/AnalyticsPrimitives';
import { iconMap } from '../components/icons';

const COLORS = ['#2563eb', '#16a34a', '#f97316', '#9333ea', '#e11d48', '#0891b2'];

const getRiskTone = (risk) => {
  if (risk === 'High') return 'red';
  if (risk === 'Medium') return 'amber';
  return 'green';
};

const student = students[0];

const twinRadar = [
  { metric: 'Attendance', value: student.attendance },
  { metric: 'Performance', value: student.performance },
  { metric: 'Engagement', value: student.engagement },
  { metric: 'Participation', value: student.participation },
  { metric: 'Assignments', value: student.assignments },
  { metric: 'Learning Speed', value: student.learningSpeed },
];

const GenericModule = ({ module }) => {
  const Icon = iconMap[module.icon] || iconMap.LayoutDashboard;

  return (
    <div>
      <PageHeader eyebrow={module.group} title={module.title} description={module.description} />
      <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
        <Panel>
          <div className="flex items-start gap-4">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-700">
              <Icon className="h-7 w-7" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-950">Module Purpose</h2>
              <p className="mt-2 text-sm leading-6 text-gray-600">
                This module converts academic signals into decisions that students, teachers, HODs, and management can act on.
              </p>
            </div>
          </div>
          <div className="mt-6 space-y-3">
            {aiInsights.slice(0, 3).map((insight) => (
              <div key={insight} className="rounded-lg border border-gray-200 p-4 text-sm leading-6 text-gray-700">
                {insight}
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="Decision Outputs" description="Operational cards expected from this intelligence module.">
          <div className="grid gap-4 sm:grid-cols-2">
            <MetricCard label="Academic Health" value={82} unit="/100" trend="+3.1%" tone="green" icon={iconMap.HeartPulse} />
            <MetricCard label="Risk Signals" value={38} detail="students under watch" tone="red" icon={iconMap.AlertTriangle} />
            <MetricCard label="Success Probability" value={91} unit="%" trend="+2.4%" tone="blue" icon={iconMap.Target} />
            <MetricCard label="Recommended Actions" value={5} detail="ready to assign" tone="indigo" icon={iconMap.Lightbulb} />
          </div>
        </Panel>
      </div>
    </div>
  );
};

const DigitalTwin = ({ module }) => (
  <div>
    <PageHeader eyebrow={module.group} title={module.title} description="A virtual academic profile that combines attendance, performance, engagement, participation, assignments, learning speed, burnout, success, and placement readiness." />
    <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <Panel title={`Student Twin: ${student.name}`} description="Overall academic condition with explainable dimensions.">
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricCard label="Academic Health" value={student.health} unit="/100" tone="green" icon={iconMap.HeartPulse} />
          <MetricCard label="Success Probability" value={student.success} unit="%" tone="blue" icon={iconMap.Target} />
          <MetricCard label="Placement Readiness" value={student.placement} unit="%" tone="indigo" icon={iconMap.BriefcaseBusiness} />
        </div>
        <div className="mt-6 grid gap-4">
          {twinRadar.map((item) => (
            <ProgressBar key={item.metric} label={item.metric} value={item.value} />
          ))}
        </div>
      </Panel>
      <Panel title="Twin Radar" description="Balanced academic health view.">
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={twinRadar}>
              <PolarGrid />
              <PolarAngleAxis dataKey="metric" tick={{ fontSize: 12 }} />
              <Radar dataKey="value" stroke="#2563eb" fill="#2563eb" fillOpacity={0.25} />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    </div>
  </div>
);

const AcademicHealth = ({ module }) => (
  <div>
    <PageHeader eyebrow={module.group} title={module.title} description="A single score representing a student's overall academic condition using weighted academic signals." />
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <Panel title="Health Formula" description="Attendance 30%, Performance 25%, Engagement 20%, Assignments 15%, Participation 10%.">
        <div className="space-y-4">
          <ProgressBar label="Attendance contribution" value={30} tone="bg-blue-600" />
          <ProgressBar label="Performance contribution" value={25} tone="bg-green-600" />
          <ProgressBar label="Engagement contribution" value={20} tone="bg-indigo-600" />
          <ProgressBar label="Assignments contribution" value={15} tone="bg-orange-500" />
          <ProgressBar label="Participation contribution" value={10} tone="bg-pink-600" />
        </div>
      </Panel>
      <Panel title="Student Segmentation" description="Instant identification of top, average, and risk students.">
        <div className="grid gap-4 md:grid-cols-3">
          {students.map((item) => (
            <div key={item.name} className="rounded-lg border border-gray-200 p-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-gray-950">{item.name}</h3>
                <StatusBadge tone={item.health >= 75 ? 'green' : 'red'}>{item.health >= 75 ? 'Good' : 'At Risk'}</StatusBadge>
              </div>
              <p className="mt-3 text-3xl font-bold text-gray-950">{item.health}<span className="text-sm text-gray-500"> / 100</span></p>
              <p className="mt-2 text-sm text-gray-600">{item.pattern}</p>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  </div>
);

const Predictions = ({ module }) => (
  <div>
    <PageHeader eyebrow={module.group} title={module.title} description="Predict future grades, pass probability, failure risk, success probability, and placement readiness from historical academic data." />
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
      <MetricCard label="Predicted Grade" value="B+" detail="from current trend" tone="blue" icon={iconMap.Brain} />
      <MetricCard label="Pass Probability" value={96} unit="%" tone="green" icon={iconMap.Target} />
      <MetricCard label="Failure Risk" value={4} unit="%" tone="red" icon={iconMap.AlertTriangle} />
      <MetricCard label="Success Probability" value={91} unit="%" tone="indigo" icon={iconMap.Activity} />
      <MetricCard label="Placement Readiness" value={71} unit="%" tone="amber" icon={iconMap.BriefcaseBusiness} />
    </div>
    <Panel className="mt-6" title="Prediction Trend" description="Forward-looking academic trajectory.">
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={trendSeries} margin={{ left: -20, right: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="week" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip />
            <Line type="monotone" dataKey="prediction" stroke="#2563eb" strokeWidth={3} />
            <Line type="monotone" dataKey="performance" stroke="#16a34a" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  </div>
);

const Simulation = ({ module }) => {
  const [attendance, setAttendance] = useState(75);
  const [quiz, setQuiz] = useState(65);
  const [assignments, setAssignments] = useState(82);
  const [participation, setParticipation] = useState(70);

  const score = Math.round(attendance * 0.3 + quiz * 0.3 + assignments * 0.25 + participation * 0.15);
  const grade = score >= 85 ? 'A' : score >= 75 ? 'B+' : score >= 65 ? 'B' : 'C';

  const sliders = [
    ['Attendance', attendance, setAttendance],
    ['Quiz Average', quiz, setQuiz],
    ['Assignment Completion', assignments, setAssignments],
    ['Participation', participation, setParticipation],
  ];

  return (
    <div>
      <PageHeader eyebrow={module.group} title={module.title} description="Test future academic scenarios and see how attendance, quiz scores, assignment completion, and participation change outcomes." />
      <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <Panel title="Scenario Controls" description="Move the sliders to simulate future outcomes.">
          <div className="space-y-6">
            {sliders.map(([label, value, setter]) => (
              <label key={label} className="block">
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-gray-700">{label}</span>
                  <span className="font-semibold text-gray-950">{value}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={value}
                  onChange={(event) => setter(Number(event.target.value))}
                  className="w-full"
                />
              </label>
            ))}
          </div>
        </Panel>
        <Panel title="Simulated Outcome" description="Decision intelligence output from the current scenario.">
          <div className="grid gap-4 sm:grid-cols-2">
            <MetricCard label="Future Grade" value={grade} detail="estimated" tone="blue" icon={iconMap.Target} />
            <MetricCard label="Future CGPA Signal" value={(score / 10).toFixed(1)} detail="normalized score" tone="green" icon={iconMap.Activity} />
            <MetricCard label="Success Probability" value={Math.min(score + 8, 99)} unit="%" tone="indigo" icon={iconMap.Brain} />
            <MetricCard label="Placement Readiness" value={Math.min(score - 5, 95)} unit="%" tone="amber" icon={iconMap.BriefcaseBusiness} />
          </div>
        </Panel>
      </div>
    </div>
  );
};

const ClassroomHeatmap = ({ module }) => (
  <div>
    <PageHeader eyebrow={module.group} title={module.title} description="Interactive classroom engagement heatmap to identify attention loss areas instantly." />
    <Panel title="Seat Zone Engagement" description="Front, middle, and back-row engagement comparison.">
      <div className="grid gap-3 sm:grid-cols-3">
        {classroomHeatmap.map((cell) => (
          <div
            key={cell.zone}
            className="rounded-lg border p-5 text-center"
            style={{
              backgroundColor: `rgba(37, 99, 235, ${Math.max(cell.engagement / 130, 0.18)})`,
              borderColor: 'rgba(37, 99, 235, 0.18)',
            }}
          >
            <p className="text-sm font-semibold text-gray-950">{cell.zone}</p>
            <p className="mt-2 text-3xl font-bold text-gray-950">{cell.engagement}%</p>
          </div>
        ))}
      </div>
    </Panel>
  </div>
);

const Burnout = ({ module }) => (
  <div>
    <PageHeader eyebrow={module.group} title={module.title} description="Detect burnout before academic failure occurs using declining attendance, performance, and engagement signals." />
    <div className="grid gap-4 md:grid-cols-3">
      {students.map((item) => (
        <Panel key={item.name}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-gray-950">{item.name}</h2>
            <StatusBadge tone={getRiskTone(item.burnout)}>{item.burnout}</StatusBadge>
          </div>
          <div className="mt-4 space-y-3">
            <ProgressBar label="Attendance" value={item.attendance} />
            <ProgressBar label="Performance" value={item.performance} tone="bg-green-600" />
            <ProgressBar label="Engagement" value={item.engagement} tone="bg-orange-500" />
          </div>
          <p className="mt-4 text-sm leading-6 text-gray-600">
            Evidence: attendance, performance, and engagement are evaluated together to avoid false alarms.
          </p>
        </Panel>
      ))}
    </div>
  </div>
);

const Copilot = ({ module }) => {
  const [message, setMessage] = useState('How can I improve my grade?');
  const answer = [
    'Increase attendance to at least 85% this month.',
    'Complete pending DBMS assignments before the next review.',
    'Improve quiz average by 10 marks through two focused practice tests.',
  ];

  return (
    <div>
      <PageHeader eyebrow={module.group} title={module.title} description="A personal AI academic mentor focused on performance, attendance, placement, and intervention planning." />
      <Panel title="Academic Coach">
        <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
          <p className="text-sm font-semibold text-gray-950">Student</p>
          <p className="mt-1 text-sm text-gray-700">{message}</p>
        </div>
        <div className="mt-4 rounded-lg border border-blue-100 bg-blue-50 p-4">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-blue-700" />
            <p className="text-sm font-semibold text-gray-950">AI Academic Coach</p>
          </div>
          <ul className="mt-3 space-y-2 text-sm leading-6 text-gray-700">
            {answer.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
        <form className="mt-4 flex gap-2" onSubmit={(event) => event.preventDefault()}>
          <input
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            className="min-w-0 flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
          <button type="submit" className="inline-flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-semibold text-white">
            <Send className="h-4 w-4" />
            Ask
          </button>
        </form>
      </Panel>
    </div>
  );
};

const Placement = ({ module }) => (
  <div>
    <PageHeader eyebrow={module.group} title={module.title} description="Evaluate employability using attendance, projects, technical skills, communication, participation, and performance." />
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <Panel title="Readiness Score">
        <MetricCard label="Placement Readiness" value={student.placement} unit="%" tone="indigo" icon={iconMap.BriefcaseBusiness} />
        <div className="mt-6 space-y-4">
          <ProgressBar label="Technical Skills" value={78} />
          <ProgressBar label="Projects" value={68} tone="bg-green-600" />
          <ProgressBar label="Communication" value={62} tone="bg-orange-500" />
          <ProgressBar label="Academic Performance" value={student.performance} tone="bg-indigo-600" />
        </div>
      </Panel>
      <Panel title="Improvement Recommendations">
        <div className="space-y-3">
          {recommendations.slice(1, 5).map((item) => (
            <div key={item} className="flex items-center justify-between gap-3 rounded-lg border border-gray-200 p-4">
              <p className="text-sm text-gray-700">{item}</p>
              <ArrowRight className="h-4 w-4 text-gray-400" />
            </div>
          ))}
        </div>
      </Panel>
    </div>
  </div>
);

const SubjectDifficulty = ({ module }) => (
  <div>
    <PageHeader eyebrow={module.group} title={module.title} description="Automatically identify difficult subjects and generate improvement suggestions." />
    <Panel title="Difficulty Matrix">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[620px] text-left text-sm">
          <thead className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="py-3 pr-4">Subject</th>
              <th className="py-3 pr-4">Average Marks</th>
              <th className="py-3 pr-4">Difficulty Score</th>
              <th className="py-3 pr-4">Risk</th>
              <th className="py-3">Suggestion</th>
            </tr>
          </thead>
          <tbody>
            {subjectDifficulty.map((subject) => (
              <tr key={subject.subject} className="border-b border-gray-100">
                <td className="py-4 pr-4 font-semibold text-gray-950">{subject.subject}</td>
                <td className="py-4 pr-4">{subject.average}</td>
                <td className="py-4 pr-4">{subject.difficulty}</td>
                <td className="py-4 pr-4"><StatusBadge tone={getRiskTone(subject.risk)}>{subject.risk}</StatusBadge></td>
                <td className="py-4 text-gray-600">{subject.suggestion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  </div>
);

const MoodAnalytics = ({ module }) => (
  <div>
    <PageHeader eyebrow={module.group} title={module.title} description="Analyze interested, happy, neutral, confused, frustrated, and bored classroom mood trends." />
    <Panel title="Classroom Mood Distribution">
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={moodAnalytics} dataKey="value" nameKey="mood" outerRadius={110} label>
              {moodAnalytics.map((entry, index) => (
                <Cell key={entry.mood} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  </div>
);

const Department = ({ module }) => (
  <div>
    <PageHeader eyebrow={module.group} title={module.title} description="HOD-level Power BI-style dashboard for strong subjects, weak subjects, risk students, top teachers, attendance trends, and semester trends." />
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {departmentMetrics.map((metric) => (
        <MetricCard key={metric.label} label={metric.label} value={metric.value} tone="blue" icon={iconMap.Building2} />
      ))}
    </div>
  </div>
);

const Faculty = ({ module }) => (
  <div>
    <PageHeader eyebrow={module.group} title={module.title} description="Measure teaching impact through attendance improvement, engagement, student improvement, and performance growth." />
    <Panel title="Teaching Effectiveness Score">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {facultyMetrics.map((metric) => (
          <MetricCard key={metric.label} label={metric.label} value={metric.value} unit="/100" tone="green" icon={iconMap.Presentation} />
        ))}
      </div>
    </Panel>
  </div>
);

const Timeline = ({ module }) => (
  <div>
    <PageHeader eyebrow={module.group} title={module.title} description="Visualize student growth across semesters and show the complete academic journey." />
    <Panel title="Semester Growth">
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={academicTimeline} margin={{ left: -20, right: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis dataKey="semester" stroke="#6b7280" />
            <YAxis stroke="#6b7280" />
            <Tooltip />
            <Line type="monotone" dataKey="attendance" stroke="#2563eb" strokeWidth={2} />
            <Line type="monotone" dataKey="performance" stroke="#16a34a" strokeWidth={2} />
            <Line type="monotone" dataKey="health" stroke="#f97316" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Panel>
  </div>
);

const Recommendations = ({ module }) => (
  <div>
    <PageHeader eyebrow={module.group} title={module.title} description="Generate personalized recommendations for students, teachers, and departments from analytics signals." />
    <Panel title="Recommended Actions">
      <div className="grid gap-3 md:grid-cols-2">
        {recommendations.map((item) => (
          <div key={item} className="rounded-lg border border-gray-200 p-4 text-sm text-gray-700">{item}</div>
        ))}
      </div>
    </Panel>
  </div>
);

const ModulePage = () => {
  const location = useLocation();
  const module = useMemo(() => allModules.find((item) => item.route === location.pathname), [location.pathname]);

  if (!module) {
    return <EmptyState title="Module not found" description="This intelligence module is not registered yet." />;
  }

  const renderers = {
    '/digital-twin': DigitalTwin,
    '/academic-health': AcademicHealth,
    '/predictions': Predictions,
    '/simulation': Simulation,
    '/classroom-heatmap': ClassroomHeatmap,
    '/burnout': Burnout,
    '/copilot': Copilot,
    '/placement-readiness': Placement,
    '/subject-difficulty': SubjectDifficulty,
    '/mood-analytics': MoodAnalytics,
    '/department-intelligence': Department,
    '/faculty-effectiveness': Faculty,
    '/academic-timeline': Timeline,
    '/recommendations': Recommendations,
    '/interventions': Recommendations,
  };

  const Renderer = renderers[module.route] || GenericModule;
  return <Renderer module={module} />;
};

export default ModulePage;
