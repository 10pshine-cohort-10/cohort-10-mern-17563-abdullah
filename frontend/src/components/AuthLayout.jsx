import { Link } from 'react-router-dom';
import BrandLogo from './BrandLogo';

export default function AuthLayout({
  title,
  subtitle,
  children,
  footerText,
  footerLinkText,
  footerLinkTo,
}) {
  return (
    <div className="auth-page">
      <div className="auth-backdrop" aria-hidden="true">
        <div className="auth-blob auth-blob-1" />
        <div className="auth-blob auth-blob-2" />
      </div>

      <main className="auth-card" role="main">
        <div className="auth-header">
          <BrandLogo />
          <h1 className="auth-title">{title}</h1>
          <p className="auth-subtitle">{subtitle}</p>
        </div>

        {children}

        {footerText && footerLinkText && footerLinkTo && (
          <p className="auth-footer">
            {footerText}{' '}
            <Link to={footerLinkTo} className="auth-link">
              {footerLinkText}
            </Link>
          </p>
        )}
      </main>
    </div>
  );
}
