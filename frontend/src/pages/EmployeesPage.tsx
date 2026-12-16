import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Search, Eye, Pencil, Trash2, Users, AlertCircle, X } from 'lucide-react';
import { listEmployees, createEmployee, updateEmployee, deleteEmployee } from '../api/employees';
import type { EmployeePayload } from '../api/employees';
import type { Employee, PaginatedEmployees } from '../types';
import { getErrorMessage, getFieldErrors } from '../api/client';
import { formatSalary, fullName } from '../utils/format';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Modal } from '../components/Modal';
import { PageLoading, StatusBlock } from '../components/StatusBlock';
import './EmployeesPage.css';

type FormMode = 'create' | 'edit';

interface FormState {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  job_title: string;
  salary: string;
}

const emptyForm: FormState = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  job_title: '',
  salary: '',
};

function toFormState(emp: Employee): FormState {
  return {
    first_name: emp.first_name || '',
    last_name: emp.last_name || '',
    email: emp.email || '',
    phone: emp.phone || '',
    job_title: emp.job_title || '',
    salary: emp.salary === null || emp.salary === undefined ? '' : String(emp.salary),
  };
}

function validate(values: FormState): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!values.first_name.trim()) errors.first_name = 'First name is required.';
  if (!values.last_name.trim()) errors.last_name = 'Last name is required.';
  if (!values.email.trim()) errors.email = 'Email is required.';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Enter a valid email address.';
  if (!values.job_title.trim()) errors.job_title = 'Job title is required.';
  if (values.salary === '' || values.salary === null) errors.salary = 'Salary is required.';
  else if (Number.isNaN(Number(values.salary)) || Number(values.salary) < 0) errors.salary = 'Enter a valid salary amount.';
  return errors;
}

export function EmployeesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [data, setData] = useState<PaginatedEmployees | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<FormMode>('create');
  const [activeEmployee, setActiveEmployee] = useState<Employee | null>(null);
  const [formValues, setFormValues] = useState<FormState>(emptyForm);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formGeneralError, setFormGeneralError] = useState<string | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async (targetPage = page) => {
    setLoading(true);
    setError(null);
    try {
      const res = await listEmployees(targetPage);
      setData(res.data);
      setPage(res.data.current_page);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load employees.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (searchParams.get('create') === '1') {
      openCreate();
      searchParams.delete('create');
      setSearchParams(searchParams, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filtered = useMemo(() => {
    const items = data?.data || [];
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((emp) => {
      const hay = `${emp.first_name} ${emp.last_name} ${emp.email} ${emp.job_title || ''} ${emp.phone || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [data, query]);

  const openCreate = () => {
    setFormMode('create');
    setActiveEmployee(null);
    setFormValues(emptyForm);
    setFormErrors({});
    setFormGeneralError(null);
    setFormOpen(true);
  };

  const openEdit = (emp: Employee) => {
    setFormMode('edit');
    setActiveEmployee(emp);
    setFormValues(toFormState(emp));
    setFormErrors({});
    setFormGeneralError(null);
    setFormOpen(true);
  };

  const closeForm = () => {
    if (formSubmitting) return;
    setFormOpen(false);
  };

  const handleFormChange = (field: keyof FormState, value: string) => {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormGeneralError(null);
    const nextErrors = validate(formValues);
    if (Object.keys(nextErrors).length > 0) {
      setFormErrors(nextErrors);
      return;
    }

    const payload: EmployeePayload = {
      first_name: formValues.first_name.trim(),
      last_name: formValues.last_name.trim(),
      email: formValues.email.trim(),
      phone: formValues.phone.trim(),
      job_title: formValues.job_title.trim(),
      salary: Number(formValues.salary),
    };

    setFormSubmitting(true);
    try {
      if (formMode === 'create') {
        await createEmployee(payload);
        setNotice({ type: 'success', message: 'Employee created successfully.' });
        setFormOpen(false);
        setPage(1);
        await load(1);
      } else if (activeEmployee) {
        await updateEmployee(activeEmployee.id, payload);
        setNotice({ type: 'success', message: 'Employee updated successfully.' });
        setFormOpen(false);
        await load(page);
      }
    } catch (err) {
      const fe = getFieldErrors(err);
      if (Object.keys(fe).length > 0) setFormErrors(fe);
      setFormGeneralError(getErrorMessage(err, 'Unable to save employee. Please review the details and try again.'));
    } finally {
      setFormSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteEmployee(deleteTarget.id);
      setNotice({ type: 'success', message: 'Employee deleted successfully.' });
      const nextPage = data && data.data.length === 1 && page > 1 ? page - 1 : page;
      setDeleteTarget(null);
      await load(nextPage);
    } catch (err) {
      setNotice({ type: 'error', message: getErrorMessage(err, 'Unable to delete employee.') });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const total = data?.total ?? 0;
  const from = data?.from ?? (data && data.data.length > 0 ? (data.current_page - 1) * data.per_page + 1 : 0);
  const to = data?.to ?? (data ? (data.current_page - 1) * data.per_page + data.data.length : 0);

  return (
    <div className="employees-page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Employees</h1>
          <p className="page-subtitle">Manage employee records, details, and updates.</p>
        </div>
        <Button onClick={openCreate} iconLeft={<Plus size={16} />}>
          Add employee
        </Button>
      </div>

      {notice && (
        <div className={`alert ${notice.type === 'success' ? 'alert-success' : 'alert-error'} page-notice`} role="status">
          <span>{notice.message}</span>
          <button className="notice-dismiss" onClick={() => setNotice(null)} aria-label="Dismiss message">
            <X size={16} />
          </button>
        </div>
      )}

      <div className="card">
        <div className="card-header employees-card-header">
          <div>
            <h2 className="card-title">All employees</h2>
            <p className="card-subtitle">
              {loading ? 'Loading records...' : `${total} ${total === 1 ? 'record' : 'records'} total`}
            </p>
          </div>
          <div className="employees-toolbar">
            <div className="employees-search">
              <Input
                name="search"
                placeholder="Search this page..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                iconLeft={<Search size={16} />}
                aria-label="Search employees on this page"
              />
            </div>
          </div>
        </div>

        {loading && <PageLoading message="Loading employees..." />}

        {!loading && error && (
          <StatusBlock
            icon={<AlertCircle size={22} />}
            title="Couldn’t load employees"
            description={error}
            action={<Button variant="secondary" size="sm" onClick={() => load(page)}>Try again</Button>}
          />
        )}

        {!loading && !error && data && data.data.length === 0 && (
          <StatusBlock
            icon={<Users size={22} />}
            title="No employees yet"
            description="Add your first employee to start building your team records."
            action={<Button onClick={openCreate} iconLeft={<Plus size={16} />}>Add employee</Button>}
          />
        )}

        {!loading && !error && data && data.data.length > 0 && filtered.length === 0 && (
          <StatusBlock
            icon={<Search size={22} />}
            title="No matching employees"
            description="No employees on this page match your search. Try a different name, email, or job title."
            action={<Button variant="secondary" size="sm" onClick={() => setQuery('')}>Clear search</Button>}
          />
        )}

        {!loading && !error && filtered.length > 0 && (
          <>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Job title</th>
                    <th>Salary</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((emp) => (
                    <tr key={emp.id}>
                      <td>
                        <div className="employee-name-cell">
                          <span className="employee-avatar" aria-hidden="true">
                            {(emp.first_name?.[0] || '') + (emp.last_name?.[0] || '')}
                          </span>
                          <div>
                            <div className="cell-primary">{fullName(emp.first_name, emp.last_name)}</div>
                          </div>
                        </div>
                      </td>
                      <td className="cell-muted">{emp.email}</td>
                      <td className="cell-muted">{emp.phone || '—'}</td>
                      <td>{emp.job_title || '—'}</td>
                      <td className="cell-muted">{formatSalary(emp.salary)}</td>
                      <td>
                        <div className="table-actions">
                          <Link to={`/employees/${emp.id}`} className="icon-btn" aria-label={`View ${fullName(emp.first_name, emp.last_name)}`} title="View">
                            <Eye size={16} />
                          </Link>
                          <button className="icon-btn" onClick={() => openEdit(emp)} aria-label={`Edit ${fullName(emp.first_name, emp.last_name)}`} title="Edit">
                            <Pencil size={16} />
                          </button>
                          <button className="icon-btn danger" onClick={() => setDeleteTarget(emp)} aria-label={`Delete ${fullName(emp.first_name, emp.last_name)}`} title="Delete">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="pagination">
              <p className="pagination-info">
                Showing {from} to {to} of {total} results
                {query.trim() ? <span className="pagination-filter-note"> (filtered on this page)</span> : ''}
              </p>
              <div className="pagination-controls">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => load(page - 1)}
                  disabled={page <= 1 || loading}
                >
                  Previous
                </Button>
                <span className="pagination-page">Page {data?.current_page} of {data?.last_page}</span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => load(page + 1)}
                  disabled={!data || page >= data.last_page || loading}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      <Modal
        open={formOpen}
        onClose={closeForm}
        title={formMode === 'create' ? 'Add employee' : 'Edit employee'}
        subtitle={formMode === 'create' ? 'Enter the employee’s details below.' : `Update details for ${activeEmployee ? fullName(activeEmployee.first_name, activeEmployee.last_name) : 'this employee'}.`}
        footer={
          <>
            <Button variant="secondary" onClick={closeForm} disabled={formSubmitting}>Cancel</Button>
            <Button type="submit" form="employee-form" loading={formSubmitting}>
              {formMode === 'create' ? 'Create employee' : 'Save changes'}
            </Button>
          </>
        }
      >
        {formGeneralError && <div className="alert alert-error" style={{ marginBottom: 16 }} role="alert">{formGeneralError}</div>}
        <form id="employee-form" onSubmit={handleSubmit} noValidate>
          <div className="form-grid">
            <Input
              label="First name"
              name="first_name"
              value={formValues.first_name}
              onChange={(e) => handleFormChange('first_name', e.target.value)}
              error={formErrors.first_name}
              placeholder="First name"
              disabled={formSubmitting}
              required
            />
            <Input
              label="Last name"
              name="last_name"
              value={formValues.last_name}
              onChange={(e) => handleFormChange('last_name', e.target.value)}
              error={formErrors.last_name}
              placeholder="Last name"
              disabled={formSubmitting}
              required
            />
            <div className="full">
              <Input
                label="Email address"
                name="email"
                type="email"
                value={formValues.email}
                onChange={(e) => handleFormChange('email', e.target.value)}
                error={formErrors.email}
                placeholder="name@company.com"
                disabled={formSubmitting}
                required
              />
            </div>
            <Input
              label="Phone"
              name="phone"
              value={formValues.phone}
              onChange={(e) => handleFormChange('phone', e.target.value)}
              error={formErrors.phone}
              placeholder="Phone number"
              disabled={formSubmitting}
              optional
            />
            <Input
              label="Job title"
              name="job_title"
              value={formValues.job_title}
              onChange={(e) => handleFormChange('job_title', e.target.value)}
              error={formErrors.job_title}
              placeholder="e.g. Product Designer"
              disabled={formSubmitting}
              required
            />
            <div className="full">
              <Input
                label="Salary"
                name="salary"
                type="number"
                min="0"
                step="0.01"
                value={formValues.salary}
                onChange={(e) => handleFormChange('salary', e.target.value)}
                error={formErrors.salary}
                placeholder="0.00"
                disabled={formSubmitting}
                required
              />
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => { if (!deleting) setDeleteTarget(null); }}
        title="Delete employee"
        subtitle={deleteTarget ? `Are you sure you want to delete ${fullName(deleteTarget.first_name, deleteTarget.last_name)}? This action cannot be undone.` : ''}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteTarget(null)} disabled={deleting}>Cancel</Button>
            <Button variant="danger-solid" onClick={confirmDelete} loading={deleting}>Delete employee</Button>
          </>
        }
      >
        <div className="delete-warning">
          <p className="delete-warning-text">
            The employee record will be permanently removed from the system.
          </p>
        </div>
      </Modal>
    </div>
  );
}
