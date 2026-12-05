import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarCheck2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Filter,
  Info,
  Loader2,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  attendanceService,
  employeeService,
  extractErrorMessage,
} from '../services/api';

const PAGE_SIZE = 10;

const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getCurrentTimeString = () => {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
};

const normalizeTimeWithSeconds = (value) => {
  if (!value) return '09:00:00';
  const trimmed = value.trim();
  return /^\d{2}:\d{2}$/.test(trimmed) ? `${trimmed}:00` : trimmed;
};

const isLateCheckIn = (checkInTime = '') => checkInTime > '09:45:00';

export default function Attendance() {
  const [employees, setEmployees] = useState([]);
  const [records, setRecords] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 0 });
  const [page, setPage] = useState(1);

  // Check-in form state
  const [employeeId, setEmployeeId] = useState('');
  const [checkInDate, setCheckInDate] = useState(getTodayDateString);
  const [checkInTime, setCheckInTime] = useState(getCurrentTimeString);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState('');

  // Filter state
  const [filters, setFilters] = useState({
    employee_id: '',
    from: '',
    to: '',
  });
  const [loading, setLoading] = useState(true);
  const [tableError, setTableError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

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
      // Dropdown remains empty if employee fetch fails
    }
  }, []);

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    setTableError('');
    try {
      const response = await attendanceService.getAll({
        page,
        limit: PAGE_SIZE,
        employee_id: filters.employee_id ? Number(filters.employee_id) : undefined,
        from: filters.from || undefined,
        to: filters.to || undefined,
      });
      setRecords(response.data);
      setMeta(response.meta);
    } catch (err) {
      setTableError(extractErrorMessage(err, 'Failed to load attendance records.'));
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    loadAllEmployees();
  }, [loadAllEmployees]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const handleCheckInSubmit = async (event) => {
    event.preventDefault();
    setSubmitError('');
    setSubmitSuccess('');

    if (!employeeId) {
      setSubmitError('Please select an employee.');
      return;
    }

    const formattedTime = normalizeTimeWithSeconds(checkInTime);
    setSubmitting(true);
    try {
      const saved = await attendanceService.checkIn({
        employee_id: Number(employeeId),
        date: checkInDate,
        check_in_time: formattedTime,
      });
      setSubmitSuccess(
        `Saved check-in for ${saved.employee_name} on ${saved.date} at ${saved.check_in_time}.`,
      );
      setPage(1);
      await fetchAttendance();
    } catch (err) {
      setSubmitError(extractErrorMessage(err, 'Failed to record attendance.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters({ employee_id: '', from: '', to: '' });
    setPage(1);
  };

  const handleDeleteRecord = async (record) => {
    setDeletingId(record.id);
    setTableError('');
    try {
      await attendanceService.remove(record.id);
      if (records.length === 1 && page > 1) {
        setPage((p) => Math.max(1, p - 1));
      } else {
        await fetchAttendance();
      }
    } catch (err) {
      setTableError(extractErrorMessage(err, 'Failed to delete attendance record.'));
    } finally {
      setDeletingId(null);
    }
  };

  const totalPages = meta.totalPages || 0;
  const startItem = meta.total === 0 ? 0 : (page - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(page * PAGE_SIZE, meta.total);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Gosh&apos;s Attendance
        </h2>
        <p className="text-sm text-slate-500">
          Record daily employee check-ins and monitor punctuality across teams
        </p>
      </div>

      {/* Daily Check-In Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-md shadow-indigo-500/20">
              <CalendarCheck2 className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Daily Check-In</h3>
              <p className="text-xs text-slate-500">
                Submit check-in time in HH:mm:ss format
              </p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3.5 py-2 text-xs font-medium text-indigo-800">
            <Info className="h-3.5 w-3.5 shrink-0 text-indigo-600" />
            <span>Re-submitting for the same employee &amp; date updates existing check-in time.</span>
          </div>
        </div>

        {submitError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <span>{submitError}</span>
          </div>
        )}

        {submitSuccess && (
          <div
            role="status"
            className="mb-4 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-700"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
            <span>{submitSuccess}</span>
          </div>
        )}

        <form onSubmit={handleCheckInSubmit} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label
              htmlFor="checkin-employee"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Employee <span className="text-rose-500">*</span>
            </label>
            <select
              id="checkin-employee"
              required
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="">Select an employee...</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name} ({emp.designation})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="checkin-date"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Date <span className="text-rose-500">*</span>
            </label>
            <input
              id="checkin-date"
              type="date"
              required
              value={checkInDate}
              onChange={(e) => setCheckInDate(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label
              htmlFor="checkin-time"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Check-In Time (HH:mm:ss) <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Clock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="checkin-time"
                type="time"
                step="1"
                required
                value={checkInTime}
                onChange={(e) => setCheckInTime(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-3.5 font-mono text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>
          </div>

          <div className="flex items-end">
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary-gradient flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <CalendarCheck2 className="h-4 w-4" />
                  <span>Record Check-In</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <Filter className="h-4 w-4 text-indigo-600" />
            <span>Filter Attendance Logs</span>
          </div>
          {(filters.employee_id || filters.from || filters.to) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Clear Filters
            </button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="filter-employee" className="mb-1 block text-xs font-medium text-slate-600">
              Employee
            </label>
            <select
              id="filter-employee"
              name="employee_id"
              value={filters.employee_id}
              onChange={handleFilterChange}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="">All Employees</option>
              {employees.map((emp) => (
                <option key={emp.id} value={emp.id}>
                  {emp.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-from" className="mb-1 block text-xs font-medium text-slate-600">
              From Date
            </label>
            <input
              id="filter-from"
              name="from"
              type="date"
              value={filters.from}
              onChange={handleFilterChange}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="filter-to" className="mb-1 block text-xs font-medium text-slate-600">
              To Date
            </label>
            <input
              id="filter-to"
              name="to"
              type="date"
              value={filters.to}
              onChange={handleFilterChange}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>
      </div>

      {tableError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{tableError}</span>
        </div>
      )}

      {/* Attendance Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-6 py-3.5 font-semibold">Employee</th>
                <th className="px-6 py-3.5 font-semibold">Designation</th>
                <th className="px-6 py-3.5 font-semibold">Date</th>
                <th className="px-6 py-3.5 font-semibold">Check-In Time</th>
                <th className="px-6 py-3.5 font-semibold">Status</th>
                <th className="px-6 py-3.5 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                    <div className="inline-flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
                      <span>Loading attendance records...</span>
                    </div>
                  </td>
                </tr>
              ) : records.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <CalendarCheck2 className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                    <p className="font-semibold text-slate-700">No attendance records found</p>
                    <p className="mt-1 text-xs text-slate-500">
                      Record a daily check-in above or adjust your filter criteria.
                    </p>
                  </td>
                </tr>
              ) : (
                records.map((record) => {
                  const late = isLateCheckIn(record.check_in_time);
                  return (
                    <tr key={record.id} className="transition-colors hover:bg-indigo-50/30">
                      <td className="px-6 py-4 font-semibold text-slate-900">
                        {record.employee_name}
                      </td>
                      <td className="px-6 py-4 text-slate-600">{record.designation}</td>
                      <td className="px-6 py-4 font-mono text-xs text-slate-700">{record.date}</td>
                      <td className="px-6 py-4 font-mono font-medium text-slate-800">
                        {record.check_in_time}
                      </td>
                      <td className="px-6 py-4">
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
                      <td className="px-6 py-4 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteRecord(record)}
                          disabled={deletingId === record.id}
                          className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 disabled:opacity-50"
                          title="Delete attendance record"
                        >
                          {deletingId === record.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-3.5 sm:flex-row">
          <p className="text-xs text-slate-600">
            Showing <span className="font-semibold text-slate-900">{startItem}</span> to{' '}
            <span className="font-semibold text-slate-900">{endItem}</span> of{' '}
            <span className="font-semibold text-slate-900">{meta.total}</span> records
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1 || loading}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Previous
            </button>
            <span className="px-2 text-xs font-medium text-slate-600">
              Page {totalPages === 0 ? 0 : page} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= totalPages || loading}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
