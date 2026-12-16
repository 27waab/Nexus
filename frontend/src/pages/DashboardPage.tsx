import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, ArrowRight, Mail, Briefcase, AlertCircle, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { listEmployees } from '../api/employees';
import type { Employee, PaginatedEmployees } from '../types';
import { getErrorMessage } from '../api/client';
import { formatSalary, fullName } from '../utils/format';
import { PageLoading, StatusBlock } from '../components/StatusBlock';
import './DashboardPage.css';

export function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<PaginatedEmployees | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listEmployees(1);
      setData(res.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load dashboard data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const recent = useMemo(() => (data?.data || []).slice(0, 5), [data]);

  return (
    <div className="dashboard-page">
      <div className="page-header">
        <div>
          <p className="dashboard-greeting">Welcome back, {user?.name?.split(' ')[0] || 'there'}</p>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Here’s a clear view of your employee workspace.</p>
        </div>
        <Link to="/employees" className="btn btn-primary">
          <Users size={16} aria-hidden="true" />
          Manage employees
        </Link>
      </div>

      {loading && (
        <div className="card">
          <PageLoading message="Loading workspace overview..." />
        </div>
      )}

      {!loading && error && (
        <div className="card">
          <StatusBlock
            icon={<AlertCircle size={22} />}
            title="Couldn’t load dashboard data"
            description={error}
            action={<button className="btn btn-secondary btn-sm" onClick={load}>Try again</button>}
          />
        </div>
      )}

      {!loading && !error && data && (
        <>
          <div className="dashboard-stats">
            <div className="stat-card card">
              <div className="stat-card-top">
                <div className="stat-icon">
                  <Users size={18} />
                </div>
                <span className="stat-label">Total employees</span>
              </div>
              <p className="stat-value">{data.total}</p>
              <p className="stat-meta">Records in the system</p>
            </div>

            <div className="stat-card card">
              <div className="stat-card-top">
                <div className="stat-icon stat-icon-neutral">
                  <Briefcase size={18} />
                </div>
                <span className="stat-label">Showing on this page</span>
              </div>
              <p className="stat-value">{data.data.length}</p>
              <p className="stat-meta">Page {data.current_page} of {data.last_page}</p>
            </div>

            <div className="stat-card card stat-card-accent">
              <div className="stat-card-top">
                <div className="stat-icon stat-icon-accent">
                  <UserPlus size={18} />
                </div>
                <span className="stat-label">Quick action</span>
              </div>
              <p className="stat-action-title">Add a new employee</p>
              <p className="stat-meta">Create a record when a new team member joins.</p>
              <Link to="/employees?create=1" className="stat-link">
                Open employee form <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          <div className="card dashboard-table-card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Recent employees</h2>
                <p className="card-subtitle">A quick look at the latest records returned by the system.</p>
              </div>
              <Link to="/employees" className="btn btn-secondary btn-sm">
                View all
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            </div>

            {recent.length === 0 ? (
              <StatusBlock
                icon={<Users size={22} />}
                title="No employees yet"
                description="When employees are added, they’ll appear here."
                action={<Link to="/employees?create=1" className="btn btn-primary btn-sm">Add employee</Link>}
              />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Job title</th>
                      <th>Salary</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.map((emp: Employee) => (
                      <tr key={emp.id}>
                        <td>
                          <div className="employee-name-cell">
                            <span className="employee-avatar" aria-hidden="true">
                              {(emp.first_name?.[0] || '') + (emp.last_name?.[0] || '')}
                            </span>
                            <span className="cell-primary">{fullName(emp.first_name, emp.last_name)}</span>
                          </div>
                        </td>
                        <td className="cell-muted">
                          <span className="inline-meta">
                            <Mail size={14} aria-hidden="true" />
                            {emp.email}
                          </span>
                        </td>
                        <td>{emp.job_title || '—'}</td>
                        <td className="cell-muted">{formatSalary(emp.salary)}</td>
                        <td style={{ textAlign: 'right' }}>
                          <Link to={`/employees/${emp.id}`} className="table-link">View</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
