import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/router';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import withAuth from '../components/withAuth';
import CustomerModal from '../components/CustomerModal';
import { customersAPI } from '../lib/api';

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCustomer, setEditCustomer] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const router = useRouter();

  const fetchCustomers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await customersAPI.getAll({ search, status: statusFilter });
      setCustomers(res.data.customers);
      setTotal(res.data.total);
    } catch {
      toast.error('Failed to load customers.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    const timeout = setTimeout(fetchCustomers, 300);
    return () => clearTimeout(timeout);
  }, [fetchCustomers]);

  // Open add modal if ?action=add in URL
  useEffect(() => {
    if (router.query.action === 'add') {
      setShowModal(true);
      setEditCustomer(null);
    }
  }, [router.query]);

  const handleDelete = async (id) => {
    try {
      await customersAPI.delete(id);
      toast.success('Customer deleted.');
      setDeleteTarget(null);
      fetchCustomers();
    } catch {
      toast.error('Failed to delete customer.');
    }
  };

  const openEdit = (c) => { setEditCustomer(c); setShowModal(true); };
  const openAdd = () => { setEditCustomer(null); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setEditCustomer(null); };

  const badgeClass = (s) => `badge badge-${s?.toLowerCase()}`;

  return (
    <Layout title="Customers" subtitle={` / ${total} total`}>
      {/* Search & Filter Bar */}
      <div className="search-filter-bar">
        <div className="search-input-wrap">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z" clipRule="evenodd" />
          </svg>
          <input
            type="text"
            placeholder="Search by name, email, or company..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="form-input"
          style={{ width: 'auto', minWidth: 150 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="Lead">Lead</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

        <button className="btn btn-primary" onClick={openAdd}>
          + Add Customer
        </button>
      </div>

      {/* Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Customer</th>
                <th>Phone</th>
                <th>Company</th>
                <th>Status</th>
                <th>Services</th>
                <th>Billed</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text2)' }}>
                    Loading customers...
                  </td>
                </tr>
              ) : customers.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <div className="empty-state">
                      <div className="icon">👥</div>
                      <p>{search || statusFilter ? 'No customers match your search.' : 'No customers yet. Add your first one!'}</p>
                    </div>
                  </td>
                </tr>
              ) : (
                customers.map((c) => (
                  <tr key={c._id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 34, height: 34, borderRadius: '50%', background: 'var(--accent-glow)', border: '1px solid rgba(108,99,255,0.25)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 13, color: 'var(--accent2)', flexShrink: 0 }}>
                          {c.name.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500 }}>{c.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--text2)' }}>{c.email}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text2)', fontSize: 13 }}>{c.phone}</td>
                    <td style={{ fontSize: 13 }}>{c.company || '—'}</td>
                    <td><span className={badgeClass(c.status)}>{c.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                        {c.services?.slice(0, 2).map((s) => (
                          <span key={s} style={{ fontSize: 11, padding: '2px 8px', background: 'var(--bg3)', borderRadius: 20, color: 'var(--text2)', border: '1px solid var(--border)' }}>{s}</span>
                        ))}
                        {c.services?.length > 2 && (
                          <span style={{ fontSize: 11, color: 'var(--text3)' }}>+{c.services.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--success)', fontFamily: 'Space Mono, monospace', fontSize: 13 }}>
                      ${c.totalBilled?.toLocaleString() || 0}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(c)}>✏️</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteTarget(c)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!loading && customers.length > 0 && (
          <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', fontSize: 13, color: 'var(--text2)' }}>
            Showing {customers.length} of {total} customers
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <CustomerModal
          customer={editCustomer}
          onClose={closeModal}
          onSaved={fetchCustomers}
        />
      )}

      {/* Delete Confirmation */}
      {deleteTarget && (
        <div className="modal-overlay">
          <div className="modal" style={{ maxWidth: 400 }}>
            <h2 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12 }}>Confirm Delete</h2>
            <p style={{ color: 'var(--text2)', marginBottom: 24, fontSize: 14 }}>
              Are you sure you want to delete <strong style={{ color: 'var(--text)' }}>{deleteTarget.name}</strong>? This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteTarget._id)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}

export default withAuth(Customers);
