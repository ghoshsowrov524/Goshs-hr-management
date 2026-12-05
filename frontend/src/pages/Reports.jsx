import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  ClockAlert,
  Loader2,
  Users,
} from 'lucide-react';
import {
  employeeService,
  extractErrorMessage,
  reportService,
} from '../services/api';

const getCurrentMonthString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

const calculatePunctualityRate = (daysPresent, timesLate) => {
  if (!daysPresent || daysPresent <= 0) {
    return null;
  }
  const onTimeDays = Math.max(0, daysPresent - timesLate);
  return Math.round((onTimeDays / daysPresent) * 1000) / 10;
};

export default function Reports() {
  const [month, setMonth] = useState(getCurrentMonthString);
  const [employeeId, setEmployeeId] = useState('');
  const [employees, setEmployees] = useState([]);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAllEmployees = useCallback(async () => {
    try {
      const firstPage = await employeeService.getAll({ page: 1, limit: 100 });
      let list = [...firstPage.data];
      const totalPages = firstPage.meta?.totalPages || 1;
      if (totalPages > 1) {
        const requests = [];
        for (let p = 2; p <= totalPages; p += 1) {
          requests.push(employeeService.getAll({ page: p, limit: 100 }));
        }
        const pages = await Promise.all(requests);
        pages.forEach((res) => {
          list = list.concat(res.data);
        });
      }
      setEmployees(list);
    } catch {
      // Optional employee filter; report endpoint works independently
    }
  }, []);

  const fetchReport = useCallback(async () => {
    if (!month) return;
    setLoading(true);
    setError('');
    try {
      const data = await reportService.getMonthlyAttendance({
        month,
        employee_id: employeeId ? Number(employeeId) : undefined,
      });
      setRows(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load monthly attendance report.'));
    } finally {
      setLoading(false);
    }
  }, [month, employeeId]);

  useEffect(() => {
    loadAllEmployees();
  }, [loadAllEmployees]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  const summary = useMemo(() => {
    const totalPresent = rows.reduce((sum, r) => sum + Number(r.days_present || 0), 0);
    const totalLate = rows.reduce((sum, r) => sum + Number(r.times_late || 0), 0);
    const overallRate = calculatePunctualityRate(totalPresent, totalLate);
    return {
      employeeCount: rows.length,
      totalPresent,
      totalLate,
      overallRate,
    };
  }, [rows]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Gosh&apos;s Monthly Reports
        </h2>
        <p className="text-sm text-slate-500">
          Evaluate monthly presence, late arrivals, and visual punctuality performance
        </p>
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="report-month" className="mb-1.5 block text-sm font-medium text-slate-700">
              Select Month
            </label>
            <input
              id="report-month"
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="report-employee"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Filter by Employee (Optional)
            </label>
            <select
              id="report-employee"
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="">All Employees</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.designation})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Summary KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card-elevated p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Employees
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-sm">
              <Users className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-slate-900">
            {loading ? '—' : summary.employeeCount}
          </p>
        </div>

        <div className="card-elevated p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Days Present
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-sm">
              <CalendarDays className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-emerald-700">
            {loading ? '—' : summary.totalPresent}
          </p>
        </div>

        <div className="card-elevated p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Times Late
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-rose-500 text-white shadow-sm">
              <ClockAlert className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-rose-600">
            {loading ? '—' : summary.totalLate}
          </p>
        </div>

        <div className="card-elevated p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Avg Punctuality
            </p>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white shadow-sm">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="mt-2.5 text-3xl font-extrabold text-indigo-700">
            {loading
              ? '—'
              : summary.overallRate !== null
                ? `${summary.overallRate}%`
                : 'N/A'}
          </p>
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

      {/* Report Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3.5 font-semibold">Employee Name</th>
                <th className="px-6 py-3.5 font-semibold">Designation</th>
                <th className="px-6 py-3.5 text-center font-semibold">Days Present</th>
                <th className="px-6 py-3.5 text-center font-semibold">Times Late</th>
                <th className="px-6 py-3.5 font-semibold">Punctuality Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-500">
                    <div className="inline-flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                      <span>Generating report for {month}...</span>
                    </div>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center">
                    <BarChart3 className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                    <p className="font-semibold text-slate-700">No report data available</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Try selecting a different month or employee filter.
                    </p>
                  </td>
                </tr>
              ) : (
                rows.map((row) => {
                  const rate = calculatePunctualityRate(row.days_present, row.times_late);
                  const barGradient =
                    rate === null
                      ? 'bg-slate-200'
                      : rate >= 90
                        ? 'bg-gradient-to-r from-emerald-500 to-teal-500'
                        : rate >= 70
                          ? 'bg-gradient-to-r from-amber-400 to-orange-500'
                          : 'bg-gradient-to-r from-rose-500 to-pink-600';

                  return (
                    <tr key={row.employee_id} className="transition-colors hover:bg-indigo-50/30">
                      <td className="px-6 py-4 font-semibold text-slate-900">{row.name}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {row.designation}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center font-bold text-slate-900">
                        {row.days_present}
                      </td>
                      <td className="px-6 py-4 text-center">
                        {row.times_late > 0 ? (
                          <span className="badge-late">{row.times_late}</span>
                        ) : (
                          <span className="badge-on-time">0</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {rate === null ? (
                          <span className="text-xs font-medium text-slate-400">
                            No attendance logged
                          </span>
                        ) : (
                          <div className="flex items-center gap-3">
                            <div className="h-2.5 w-36 overflow-hidden rounded-full bg-slate-100 ring-1 ring-inset ring-slate-200/70">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${barGradient}`}
                                style={{ width: `${rate}%` }}
                              />
                            </div>
                            <span className="min-w-[3.25rem] text-xs font-bold text-slate-800">
                              {rate}%
                            </span>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
