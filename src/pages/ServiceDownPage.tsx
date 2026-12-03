import React from 'react';
import { AlertOctagon } from 'lucide-react';
import { ApexLogo } from '../components/Brand/ApexLogo';

interface ServiceDownPageProps {
  message?: string;
}

export const ServiceDownPage: React.FC<ServiceDownPageProps> = ({
  message = 'This service is temporarily down. Please contact the administrator or billing support to restore access.',
}) => {
  return (
    <div
      data-mode="dark"
      style={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        padding: 24,
        background: 'var(--page-bg)',
        color: 'var(--page-text)',
      }}
    >
      <div
        className="card"
        style={{
          maxWidth: 480,
          width: '100%',
          padding: 36,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
        }}
      >
        <ApexLogo size={48} />
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '6px 14px',
            borderRadius: 999,
            background: 'rgba(239, 68, 68, 0.14)',
            color: '#ef4444',
            fontSize: 12,
            fontWeight: 700,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
          }}
        >
          <AlertOctagon size={14} /> Service Suspended
        </div>
        <h1 style={{ fontSize: 28, fontWeight: 800 }}>Service Temporarily Down</h1>
        <p className="muted" style={{ fontSize: 15, lineHeight: 1.6, margin: 0 }}>
          {message}
        </p>
      </div>
    </div>
  );
};
