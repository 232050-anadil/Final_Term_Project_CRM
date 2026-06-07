import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '../lib/auth';
import Chatbot from './Chatbot';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: '📊' },
  { href: '/customers', label: 'Customers', icon: '👥' },
  { href: '/invoice', label: 'Invoices', icon: '🧾' },
];

export default function Layout({ children, title, subtitle }) {
  const { user, logout } = useAuth();
  const router = useRouter();

  return (
    <div className="layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>NexCRM</h1>
          <p>Management System</p>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section-label">Navigation</div>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`nav-link ${router.pathname === item.href ? 'active' : ''}`}
            >
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="sidebar-footer">
          {user && (
            <div className="user-card">
              <div className="user-avatar">{user.name?.charAt(0).toUpperCase()}</div>
              <div className="user-info">
                <div className="name">{user.name}</div>
                <div className="email">{user.email}</div>
              </div>
            </div>
          )}
          <button
            onClick={logout}
            className="btn btn-ghost btn-full btn-sm"
            style={{ justifyContent: 'center' }}
          >
            🚪 Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="main">
        <header className="topbar">
          <div>
            <span className="topbar-title">
              {title}
              {subtitle && <span>{subtitle}</span>}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ fontSize: 13, color: 'var(--text2)' }}>
              👋 Hello, <strong style={{ color: 'var(--text)' }}>{user?.name?.split(' ')[0]}</strong>
            </div>
          </div>
        </header>

        <main className="page-content">{children}</main>
      </div>

      <Chatbot />
    </div>
  );
}
