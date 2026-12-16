import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Mail, Phone, Briefcase, Calendar, Pencil, Trash2, AlertCircle, DollarSign } from 'lucide-react';
import { getEmployee, updateEmployee, deleteEmployee } from '../api/employees';
import type { EmployeePayload } from '../api/employees';
import type { Employee } from '../types';
import { getErrorMessage, getFieldErrors } from '../api/client';
import { formatDate, formatSalary, fullName, getInitials } from '../utils/format';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Modal } from '../components/Modal';
import { PageLoading, StatusBlock } from '../components/StatusBlock';
import './EmployeeDetailsPage.css';

interface FormState {
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  job_title: string;
  salary: string;
}

const empty: FormState = { first_name: '', last_name: '', email: '', phone: '', job_title: '', salary: '' };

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

export function EmployeeDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const [editOpen, setEditOpen] = useState(false);
  const [formValues, setFormValues] = useState<FormState>(empty);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [formGeneralError, setFormGeneralError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getEmployee(id);
      setEmployee(res.data);
    } catch (err) {
      setError(getErrorMessage(err, 'Unable to load employee details.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const openEdit = () => {
    if (!employee) return;
    setFormValues(toFormState(employee));
    setFormErrors({});
    setFormGeneralError(null);
    setEditOpen(true);
  };

  const handleChange = (field: keyof FormState, value: string) => {
    setFormValues((p) => ({ ...p, [field]: value }));
    setFormErrors((p) => ({ ...p, [field]: '' }));
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!employee) return;
    setFormGeneralError(null);
    const next = validate(formValues);
    if (Object.keys(next).length > 0) {
      setFormErrors(next);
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
    setSaving(true);
    try {
      const res = await updateEmployee(employee.id, payload);
      setEmployee(res.data);
      setEditOpen(false);
      setNotice({ type: 'success', message: 'Employee details updated successfully.' });
    } catch (err) {
      const fe = getFieldErrors(err);
      if (Object.keys(fe).length > 0) setFormErrors(fe);
      setFormGeneralError(getErrorMessage(err, 'Unable to save changes.'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!employee) return;
    setDeleting(true);
    try {
      await deleteEmployee(employee.id);
      navigate('/employees', { replace: true });
    } catch (err) {
      setNotice({ type: 'error', message: getErrorMessage(err, 'Unable to delete employee.') });
      setDeleteOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="card">
        <PageLoading message="Loading employee details..." />
      </div>
    );
  }

  if (error || !employee) {
    return (
      <div>
        <div className="details-back-row">
          <Link to="/employees" className="back-link"><ArrowLeft size={16} /> Back to employees</Link>
        </div>
        <div className="card">
          <StatusBlock
            icon={<AlertCircle size={22} />}
            title="Employee not available"
            description={error || 'This employee could not be found.'}
            action={<Button variant="secondary" size="sm" onClick={load}>Try again</Button>}
          />
        </div>
      </div>
    );
  }

  const name = fullName(employee.first_name, employee.last_name);

  return (
    <div className="details-page">
      <div className="details-back-row">
        <Link to="/employees" className="back-link"><ArrowLeft size={16} /> Back to employees</Link>
      </div>

      {notice && (
        <div className={`alert ${notice.type === 'success' ? 'alert-success' : 'alert-error'}`} style={{ marginBottom: 16 }} role="status">
          {notice.message}
        </div>
      )}

      <div className="details-header card">
        <div className="details-header-main">
          <div className="details-avatar" aria-hidden="true">{getInitials(name)}</div>
          <div className="details-header-text">
            <p className="details-eyebrow">Employee profile</p>
            <h1 className="details-name">{name}</h1>
            <p className="details-role">{employee.job_title || 'No job title'}</p>
          </div>
        </div>
        <div className="details-actions">
          <Button variant="secondary" onClick={openEdit} iconLeft={<Pencil size={15} />}>Edit</Button>
          <Button variant="danger" onClick={() => setDeleteOpen(true)} iconLeft={<Trash2 size={15} />}>Delete</Button>
        </div>
      </div>

      <div className="details-grid">
        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Contact information</h2>
              <p className="card-subtitle">How to reach this employee.</p>
            </div>
          </div>
          <div className="card-body details-info-list">
            <div className="info-row">
              <div className="info-label"><Mail size={15} /> Email address</div>
              <div className="info-value">{employee.email || '—'}</div>
            </div>
            <div className="info-row">
              <div className="info-label"><Phone size={15} /> Phone number</div>
              <div className="info-value">{employee.phone || '—'}</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Employment details</h2>
              <p className="card-subtitle">Role and compensation information.</p>
            </div>
          </div>
          <div className="card-body details-info-list">
            <div className="info-row">
              <div className="info-label"><Briefcase size={15} /> Job title</div>
              <div className="info-value">{employee.job_title || '—'}</div>
            </div>
            <div className="info-row">
              <div className="info-label"><DollarSign size={15} /> Salary</div>
              <div className="info-value">{formatSalary(employee.salary)}</div>
            </div>
          </div>
        </div>

        <div className="card details-meta-card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Record information</h2>
              <p className="card-subtitle">System metadata for this employee record.</p>
            </div>
          </div>
          <div className="card-body details-info-list">
            <div className="info-row">
              <div className="info-label"><Calendar size={15} /> Created</div>
              <div className="info-value">{formatDate(employee.created_at)}</div>
            </div>
            <div className="info-row">
              <div className="info-label"><Calendar size={15} /> Last updated</div>
              <div className="info-value">{formatDate(employee.updated_at)}</div>
            </div>
          </div>
        </div>
      </div>

      <Modal
        open={editOpen}
        onClose={() => { if (!saving) setEditOpen(false); }}
        title="Edit employee"
        subtitle={`Update details for ${name}.`}
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditOpen(false)} disabled={saving}>Cancel</Button>
            <Button type="submit" form="edit-employee-form" loading={saving}>Save changes</Button>
          </>
        }
      >
        {formGeneralError && <div className="alert alert-error" style={{ marginBottom: 16 }} role="alert">{formGeneralError}</div>}
        <form id="edit-employee-form" onSubmit={handleSave} noValidate>
          <div className="form-grid">
            <Input label="First name" name="first_name" value={formValues.first_name} onChange={(e) => handleChange('first_name', e.target.value)} error={formErrors.first_name} disabled={saving} required />
            <Input label="Last name" name="last_name" value={formValues.last_name} onChange={(e) => handleChange('last_name', e.target.value)} error={formErrors.last_name} disabled={saving} required />
            <div className="full">
              <Input label="Email address" name="email" type="email" value={formValues.email} onChange={(e) => handleChange('email', e.target.value)} error={formErrors.email} disabled={saving} required />
            </div>
            <Input label="Phone" name="phone" value={formValues.phone} onChange={(e) => handleChange('phone', e.target.value)} error={formErrors.phone} disabled={saving} optional />
            <Input label="Job title" name="job_title" value={formValues.job_title} onChange={(e) => handleChange('job_title', e.target.value)} error={formErrors.job_title} disabled={saving} required />
            <div className="full">
              <Input label="Salary" name="salary" type="number" min="0" step="0.01" value={formValues.salary} onChange={(e) => handleChange('salary', e.target.value)} error={formErrors.salary} disabled={saving} required />
            </div>
          </div>
        </form>
      </Modal>

      <Modal
        open={deleteOpen}
        onClose={() => { if (!deleting) setDeleteOpen(false); }}
        title="Delete employee"
        subtitle={`Are you sure you want to delete ${name}? This action cannot be undone.`}
        size="sm"
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleteOpen(false)} disabled={deleting}>Cancel</Button>
            <Button variant="danger-solid" onClick={handleDelete} loading={deleting}>Delete employee</Button>
          </>
        }
      >
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.7 }}>
          The employee record will be permanently removed from the system.
        </p>
      </Modal>
    </div>
  );
}
