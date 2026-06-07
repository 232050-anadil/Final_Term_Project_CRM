import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import withAuth from '../components/withAuth';
import { customersAPI, invoicesAPI } from '../lib/api';

function StatCard({ icon, label, value, color, bg }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background: bg }}>
        <span style={{ fontSize: 22 }}>{icon}</span>
      </div>
      <div className="stat-info">
        <div className="label">{label}</div>
        <div className="value" style={{ color }}>{value}</div>
      </div>
    </div>
  );
}

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentCustomers, setRecentCustomers] = useState([]);
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [statsRes, custRes, invRes] = await Promise.all([
          customersAPI.getStats(),
          customersAPI.getAll({ limit: 5 }),
          invoicesAPI.getAll(),
        ]);
        setStats(statsRes.data);
        setRecentCustomers(custRes.data.customers);
        setRecentInvoices(invRes.data.invoices.slice(0, 4));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const statusClass = (s) => `badge badge-${s?.toLowerCase()}`;

  return (
    <Layout title="Dashboard" subtitle=" / Overview">
      {loading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--text2)' }}>Loading dashboard...</div>
      ) : (
        <>
          {/* Stats grid */}
          <div className="grid-4" style={{ marginBottom: 32 }}>
            <StatCard icon="👥" label="Total Customers" value={stats?.total || 0} color="var(--text)" bg="rgba(108,99,255,0.1)" />
            <StatCard icon="✅" label="Active" value={stats?.active || 0} color="var(--success)" bg="rgba(34,197,94,0.1)" />
            <StatCard icon="🎯" label="Leads" value={stats?.leads || 0} color="var(--warning)" bg="rgba(245,158,11,0.1)" />
            <StatCard icon="💰" label="Total Billed" value={`$${(stats?.totalBilled || 0).toLocaleString()}`} color="var(--accent2)" bg="rgba(108,99,255,0.1)" />
          </div>

          <div className="grid-2">
            {/* Recent Customers */}
            <div className="card">
              <div className="section-header">
                <h3 className="section-title">Recent Customers</h3>
                <a href="/customers" style={{ fontSize: 13, color: 'var(--accent2)' }}>View all →</a>
              </div>
              {recentCustomers.length === 0 ? (
                <div className="empty-state"><p>No customers yet</p></div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {recentCustomers.map((c) => (
                    <div key={c._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--accent-glow)', border: '1px solid rgba(108,99,255,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 14, color: 'var(--accent2)' }}>
                          {c.name.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 500 }}>{c.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text2)' }}>{c.company || c.email}</div>
                        </div>
                      </div>
                      <span className={statusClass(c.status)}>{c.status}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Invoices */}
            <div className="card">
              <div className="section-header">
                <h3 className="section-title">Recent Invoices</h3>
                <a href="/invoice" style={{ fontSize: 13, color: 'var(--accent2)' }}>View all →</a>
              </div>
              {recentInvoices.length === 0 ? (
                <div className="empty-state"><p>No invoices yet</p></div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {recentInvoices.map((inv) => (
                    <div key={inv._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 500, fontFamily: 'Space Mono, monospace' }}>{inv.invoiceNumber}</div>
                        <div style={{ fontSize: 12, color: 'var(--text2)' }}>{inv.customer?.name}</div>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--success)' }}>${inv.totalAmount?.toLocaleString()}</div>
                        <div style={{ fontSize: 11, color: 'var(--text3)' }}>{inv.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Status distribution */}
          <div className="card" style={{ marginTop: 24 }}>
            <h3 className="section-title" style={{ marginBottom: 16 }}>Customer Status Distribution</h3>
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              {[
                { label: 'Active', count: stats?.active, color: 'var(--success)', total: stats?.total },
                { label: 'Leads', count: stats?.leads, color: 'var(--warning)', total: stats?.total },
                { label: 'Inactive', count: stats?.inactive, color: 'var(--inactive)', total: stats?.total },
              ].map(({ label, count, color, total }) => {
                const pct = total ? Math.round((count / total) * 100) : 0;
                return (
                  <div key={label} style={{ flex: 1, minWidth: 180 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontSize: 13, color: 'var(--text2)' }}>{label}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color }}>{count} ({pct}%)</span>
                    </div>
                    <div style={{ height: 6, background: 'var(--bg3)', borderRadius: 3 }}>
                      <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 3, transition: 'width 0.5s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </Layout>
  );
}

export default withAuth(Dashboard);
