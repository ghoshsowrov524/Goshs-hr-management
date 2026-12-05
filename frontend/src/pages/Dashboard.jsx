import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CalendarCheck2,
  ClockAlert,
  RefreshCw,
  Sparkles,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  attendanceService,
  employeeService,
  extractErrorMessage,
} from '../services/api';

const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const isLateCheckIn = (checkInTime = '') => checkInTime > '09:45:00';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    presentToday: 0,
    lateToday: 0,
  });
  const [todayRecords, setTodayRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const today = getTodayDateString();

  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [employeesRes, firstAttendanceRes] = await Promise.all([
        employeeService.getAll({ page: 1, limit: 1 }),
        attendanceService.getAll({ date: today, page: 1, limit: 100 }),
      ]);

      let allTodayRows = [...firstAttendanceRes.data];
      const totalPages = firstAttendanceRes.meta?.totalPages || 1;

      if (totalPages > 1) {
        const pagePromises = [];
        for (let page = 2; page <= totalPages; page += 1) {
          pagePromises.push(attendanceService.getAll({ date: today, page, limit: 100 }));
        }
        const extraPages = await Promise.all(pagePromises);
        extraPages.forEach((res) => {
          allTodayRows = allTodayRows.concat(res.data);
        });
      }

      const lateCount = allTodayRows.filter((row) => isLateCheckIn(row.check_in_time)).length;

      setStats({
        totalEmployees: employeesRes.meta?.total ?? 0,
        presentToday: firstAttendanceRes.meta?.total ?? allTodayRows.length,
        lateToday: lateCount,
      });
      setTodayRecords(allTodayRows.slice(0, 6));
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard overview.'));
    } finally {
      setLoading(false);
    }
  }, [today]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const overviewCards = [
    {
      title: 'Total Employees',
      value: stats.totalEmployees,
      subtitle: 'Active Gosh’s team members',
      icon: Users,
      iconGradient: 'from-indigo-500 to-violet-600 shadow-indigo-500/30',
      ringAccent: 'hover:border-indigo-300',
      valueColor: 'text-slate-900',
    },
    {
      title: 'Present Today',
      value: stats.presentToday,
      subtitle: `Checked in on ${today}`,
      icon: UserCheck,
      iconGradient: 'from-emerald-500 to-teal-600 shadow-emerald-500/30',
      ringAccent: 'hover:border-emerald-300',
      valueColor: 'text-emerald-700',
    },
    {
      title: 'Late Arrivals Today',
      value: stats.lateToday,
      subtitle: 'Checked in after 09:45:00',
      icon: ClockAlert,
      iconGradient: 'from-amber-500 to-rose-500 shadow-rose-500/30',
      ringAccent: 'hover:border-rose-300',
      valueColor: 'text-rose-600',
    },
  ];

  const quickLinks = [
    {
      title: 'Employee Directory',
      description: 'Add new hires, update roles & salaries, upload photos, or search staff.',
      to: '/employees',
      icon: Users,
      cta: 'Manage Employees',
      badgeGradient: 'from-indigo-500 to-violet-600',
      ctaColor: 'text-indigo-600',
    },
    {
      title: 'Daily Attendance',
      description: 'Log employee check-ins in HH:mm:ss and filter daily attendance logs.',
      to: '/attendance',
      icon: CalendarCheck2,
      cta: 'Record Check-In',
      badgeGradient: 'from-emerald-500 to-teal-600',
      ctaColor: 'text-emerald-600',
    },
    {
      title: 'Monthly Reports',
      description: 'Review monthly attendance totals, late counts, and punctuality progress.',
      to: '/reports',
      icon: BarChart3,
      cta: 'Explore Reports',
      badgeGradient: 'from-violet-500 to-fuchsia-600',
      ctaColor: 'text-violet-600',
    },
  ];

  return (
    <div className="space-y-7">
      {/* Vibrant Hero Greeting Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#1e1b4b] via-indigo-700 to-violet-600 p-6 text-white shadow-xl shadow-indigo-900/15 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-violet-300/20 blur-3xl" />

        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-emerald-200 ring-1 ring-white/20 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Live HR Snapshot • {today}
            </div>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
              Welcome to Gosh&apos;s People Hub
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm text-indigo-100/90">
              Stay on top of daily attendance, keep employee records fresh, and track team
              punctuality across Gosh&apos;s in real time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={fetchDashboardData}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/15 px-4 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/25 disabled:opacity-60"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <Link
              to="/attendance"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-indigo-700 shadow-md transition hover:-translate-y-0.5 hover:bg-indigo-50"
            >
              <CalendarCheck2 className="h-4 w-4" />
              Log Check-In
            </Link>
          </div>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* Animated KPI Stat Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {overviewCards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              style={{ animationDelay: `${index * 70}ms` }}
              className={`card-elevated animate-fade-in p-6 ${card.ringAccent}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-500">{card.title}</p>
                  <p className={`mt-2.5 text-4xl font-extrabold tracking-tight ${card.valueColor}`}>
                    {loading ? '—' : card.value}
                  </p>
                  <p className="mt-1.5 text-xs font-medium text-slate-400">{card.subtitle}</p>
                </div>
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${card.iconGradient} text-white shadow-lg`}
                >
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Quick Action Cards */}
      <div>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
          Quick Actions
        </h3>
        <div className="grid gap-5 md:grid-cols-3">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="card-elevated group flex flex-col justify-between p-6 hover:border-indigo-300"
              >
                <div>
                  <div
                    className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${item.badgeGradient} text-white shadow-md transition-transform duration-200 group-hover:scale-105`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h4 className="text-base font-bold text-slate-900 group-hover:text-indigo-700">
                    {item.title}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-500">
                    {item.description}
                  </p>
                </div>
                <div className={`mt-5 inline-flex items-center gap-1.5 text-sm font-semibold ${item.ctaColor}`}>
                  <span>{item.cta}</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Recent Check-Ins Today */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Today&apos;s Check-Ins</h3>
            <p className="text-xs text-slate-500">
              Latest arrivals logged for <span className="font-semibold text-slate-700">{today}</span>
            </p>
          </div>
          <Link
            to="/attendance"
            className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
          >
            View all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading today&apos;s check-ins...
          </div>
        ) : todayRecords.length === 0 ? (
          <div className="p-10 text-center">
            <CalendarCheck2 className="mx-auto mb-2 h-8 w-8 text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">No check-ins recorded yet today</p>
            <p className="mt-1 text-xs text-slate-500">
              Head to Attendance to log the first check-in for Gosh&apos;s today.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-3 font-semibold">Employee</th>
                  <th className="px-6 py-3 font-semibold">Designation</th>
                  <th className="px-6 py-3 font-semibold">Check-In Time</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {todayRecords.map((record) => {
                  const late = isLateCheckIn(record.check_in_time);
                  return (
                    <tr key={record.id} className="transition-colors hover:bg-indigo-50/30">
                      <td className="px-6 py-3.5 font-semibold text-slate-900">
                        {record.employee_name}
                      </td>
                      <td className="px-6 py-3.5 text-slate-600">{record.designation}</td>
                      <td className="px-6 py-3.5 font-mono text-slate-700">
                        {record.check_in_time}
                      </td>
                      <td className="px-6 py-3.5">
                        {late ? (
                          <span className="badge-late">
                            <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                            Late (&gt; 09:45)
                          </span>
                        ) : (
                          <span className="badge-on-time">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            On Time
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
