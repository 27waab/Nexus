import type { ReactNode } from 'react';

interface StatusBlockProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}

export function StatusBlock({ icon, title, description, action }: StatusBlockProps) {
  return (
    <div className="state-block">
      {icon && <div className="state-icon">{icon}</div>}
      <p className="state-title">{title}</p>
      {description && <p className="state-text">{description}</p>}
      {action && <div style={{ marginTop: 10 }}>{action}</div>}
    </div>
  );
}

export function PageLoading({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="page-loading" role="status" aria-live="polite">
      <span className="spinner" aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
