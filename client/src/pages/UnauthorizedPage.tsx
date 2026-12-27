import React from 'react';
import { Link } from 'react-router-dom';

export const UnauthorizedPage: React.FC = () => {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-rose-100 text-2xl font-extrabold text-rose-600">
        403
      </div>
      <h1 className="mt-5 text-3xl font-extrabold text-slate-900">Access Restricted</h1>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        Your current account does not have access to this page. Switch accounts or return to your
        home screen.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="ds-btn-primary">
          Back to Home
        </Link>
        <Link to="/login" className="ds-btn-secondary">
          Switch Account
        </Link>
      </div>
    </div>
  );
};
