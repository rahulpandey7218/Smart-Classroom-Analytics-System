import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from 'recharts';
import { AlertTriangle, BookOpenCheck, Building2, Presentation, TrendingUp } from 'lucide-react';
import { departmentMetrics, facultyMetrics, subjectDifficulty, trendSeries } from '../data/academicIntelligence';
import { MetricCard, PageHeader, Panel, StatusBadge } from '../components/AnalyticsPrimitives';

const departmentTrend = trendSeries.map((item) => ({
  ...item,
  departmentHealth: Math.round((item.attendance + item.performance + item.engagement) / 3),
}));

const DepartmentDashboard = () => (
  <div>
    <PageHeader
      eyebrow="Department Head Dashboard"
      title="Department Intelligence Center"
      description="A HOD-level dashboard for department health, weak subjects, risk students, top teachers, semester trends, and intervention approvals."
    />

    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Department Health" value={84} unit="/100" trend="+7%" tone="blue" icon={Building2} />
      <MetricCard label="Weak Subjects" value={2} detail="CN, OS" tone="amber" icon={BookOpenCheck} />
      <MetricCard label="Risk Students" value={38} detail="12 urgent" tone="red" icon={AlertTriangle} />
      <MetricCard label="Top Teachers" value={6} detail="above 85 score" tone="green" icon={Presentation} />
    </div>

    <div className="mt-6 grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
      <Panel title="Department Health Trend" description="Attendance, performance, engagement, and combined department health.">
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={departmentTrend} margin={{ left: -20, right: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="week" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip />
              <Line type="monotone" dataKey="departmentHealth" stroke="#2563eb" strokeWidth={3} />
              <Line type="monotone" dataKey="performance" stroke="#16a34a" strokeWidth={2} />
              <Line type="monotone" dataKey="engagement" stroke="#f97316" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <Panel title="Department Snapshot" description="Strong and weak areas requiring HOD review.">
        <div className="grid gap-3">
          {departmentMetrics.map((metric) => (
            <div key={metric.label} className="rounded-lg border border-gray-200 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">{metric.label}</p>
              <p className="mt-2 text-sm font-bold text-gray-950">{metric.value}</p>
            </div>
          ))}
        </div>
      </Panel>
    </div>

    <div className="mt-6 grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
      <Panel title="Faculty Effectiveness" description="Teaching impact across attendance, engagement, improvement, and performance growth.">
        <div className="grid gap-3 sm:grid-cols-2">
          {facultyMetrics.map((metric) => (
            <MetricCard key={metric.label} label={metric.label} value={metric.value} unit="/100" tone="green" icon={Presentation} />
          ))}
        </div>
      </Panel>

      <Panel title="Subject Risk Matrix" description="Department-level subject difficulty and action status.">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="py-3 pr-4">Subject</th>
                <th className="py-3 pr-4">Average</th>
                <th className="py-3 pr-4">Difficulty</th>
                <th className="py-3 pr-4">Risk</th>
                <th className="py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {subjectDifficulty.map((subject) => (
                <tr key={subject.subject} className="border-b border-gray-100">
                  <td className="py-4 pr-4 font-semibold text-gray-950">{subject.subject}</td>
                  <td className="py-4 pr-4">{subject.average}</td>
                  <td className="py-4 pr-4">{subject.difficulty}</td>
                  <td className="py-4 pr-4"><StatusBadge tone={subject.risk === 'High' ? 'red' : subject.risk === 'Medium' ? 'amber' : 'green'}>{subject.risk}</StatusBadge></td>
                  <td className="py-4 text-gray-600">{subject.suggestion}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>

    <Panel className="mt-6" title="HOD Decisions" description="Department-level interventions ready for approval.">
      <div className="grid gap-3 md:grid-cols-3">
        {['Approve CN remedial timetable', 'Review OS lab performance gap', 'Launch communication readiness sprint'].map((item) => (
          <div key={item} className="flex items-center gap-3 rounded-lg border border-gray-200 p-4">
            <TrendingUp className="h-5 w-5 shrink-0 text-emerald-700" />
            <p className="text-sm font-medium text-gray-800">{item}</p>
          </div>
        ))}
      </div>
    </Panel>
  </div>
);

export default DepartmentDashboard;
