import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import withAuth from '../components/withAuth';
import { customersAPI, invoicesAPI } from '../lib/api';

const EMPTY_FORM = {
  customer: '',
  status: 'Draft',
  tax: 0,
  discount: 0,
  dueDate: '',
  notes: '',
};

const EMPTY_ITEM = { description: '', quantity: 1, unitPrice: 0 };

function InvoicePage() {
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [items, setItems] = useState([{ ...EMPTY_ITEM }]);
  const [loading, setLoading] = useState(false);
  const [fetchingInvoices, setFetchingInvoices] = useState(true);

  const fetchData = async () => {
    setFetchingInvoices(true);
    try {
      const [invRes, custRes] = await Promise.all([
        invoicesAPI.getAll(),
        customersAPI.getAll({ limit: 100 }),
      ]);
      setInvoices(invRes.data.invoices);
      setCustomers(custRes.data.customers);
    } catch {
      toast.error('Failed to load data.');
    } finally {
      setFetchingInvoices(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleFormChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = field === 'description' ? value : Number(value);
    setItems(updated);
  };

  const addItem = () => setItems([...items, { ...EMPTY_ITEM }]);
  const removeItem = (i) => items.length > 1 && setItems(items.filter((_, idx) => idx !== i));

  const subtotal = items.reduce((sum, it) => sum + it.quantity * it.unitPrice, 0);
  const taxAmt = (subtotal * (form.tax || 0)) / 100;
  const total = subtotal + taxAmt - (Number(form.discount) || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customer) return toast.error('Please select a customer.');
    if (items.some((it) => !it.description)) return toast.error('All items need a description.');

    setLoading(true);
    try {
      await invoicesAPI.create({ ...form, items });
      toast.success('Invoice created!');
      setShowForm(false);
      setForm(EMPTY_FORM);
      setItems([{ ...EMPTY_ITEM }]);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create invoice.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this invoice?')) return;
    try {
      await invoicesAPI.delete(id);
      toast.success('Invoice deleted.');
      fetchData();
    } catch {
      toast.error('Failed to delete invoice.');
    }
  };

  const statusColors = { Draft: 'var(--text2)', Sent: 'var(--info)', Paid: 'var(--success)', Overdue: 'var(--danger)' };

  return (
    <Layout title="Invoices" subtitle=" / Billing">
      <div className="section-header">
        <h2 className="section-title">Invoice Management</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Generate Invoice'}
        </button>
      </div>

      {/* Invoice Form */}
      {showForm && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 20 }}>New Invoice</h3>
          <form onSubmit={handleSubmit}>
            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Customer *</label>
                <select name="customer" className="form-input" value={form.customer} onChange={handleFormChange} required>
                  <option value="">Select customer...</option>
                  {customers.map((c) => (
                    <option key={c._id} value={c._id}>{c.name} — {c.company || c.email}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Status</label>
                <select name="status" className="form-input" value={form.status} onChange={handleFormChange}>
                  <option value="Draft">Draft</option>
                  <option value="Sent">Sent</option>
                  <option value="Paid">Paid</option>
                  <option value="Overdue">Overdue</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tax (%)</label>
                <input type="number" name="tax" className="form-input" min="0" max="100" value={form.tax} onChange={handleFormChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Discount ($)</label>
                <input type="number" name="discount" className="form-input" min="0" value={form.discount} onChange={handleFormChange} />
              </div>
              <div className="form-group">
                <label className="form-label">Due Date</label>
                <input type="date" name="dueDate" className="form-input" value={form.dueDate} onChange={handleFormChange} />
              </div>
            </div>

            {/* Line Items */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
                <label className="form-label" style={{ marginBottom: 0 }}>Line Items</label>
                <button type="button" className="btn btn-ghost btn-sm" onClick={addItem}>+ Add Item</button>
              </div>

              <div style={{ border: '1px solid var(--border)', borderRadius: 8, overflow: 'hidden' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '3fr 1fr 1fr auto', gap: 0, background: 'var(--bg3)', padding: '8px 12px' }}>
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Description</span>
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Qty</span>
                  <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--text3)', textTransform: 'uppercase', letterSpacing: '0.8px' }}>Unit Price</span>
                  <span></span>
                </div>
                {items.map((item, i) => (
                  <div key={i} style={{ display: 'grid', gridTemplateColumns: '3fr 1fr 1fr auto', gap: 8, padding: '8px 12px', borderTop: '1px solid var(--border)', alignItems: 'center' }}>
                    <input className="form-input" placeholder="Service description" value={item.description} onChange={(e) => handleItemChange(i, 'description', e.target.value)} />
                    <input type="number" className="form-input" min="1" value={item.quantity} onChange={(e) => handleItemChange(i, 'quantity', e.target.value)} />
                    <input type="number" className="form-input" min="0" value={item.unitPrice} onChange={(e) => handleItemChange(i, 'unitPrice', e.target.value)} />
                    <button type="button" onClick={() => removeItem(i)} style={{ background: 'none', border: 'none', color: 'var(--danger)', fontSize: 16, cursor: 'pointer', padding: '4px' }}>✕</button>
                  </div>
                ))}
              </div>
            </div>

            {/* Totals */}
            <div style={{ maxWidth: 280, marginLeft: 'auto', background: 'var(--bg3)', borderRadius: 8, padding: 16, marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                <span style={{ color: 'var(--text2)' }}>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {form.tax > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                  <span style={{ color: 'var(--text2)' }}>Tax ({form.tax}%)</span>
                  <span>${taxAmt.toFixed(2)}</span>
                </div>
              )}
              {form.discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 13 }}>
                  <span style={{ color: 'var(--text2)' }}>Discount</span>
                  <span style={{ color: 'var(--danger)' }}>-${Number(form.discount).toFixed(2)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px solid var(--border)', fontWeight: 700, fontSize: 16 }}>
                <span>Total</span>
                <span style={{ color: 'var(--success)' }}>${total.toFixed(2)}</span>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea name="notes" className="form-input" rows={2} placeholder="Payment terms, notes..." value={form.notes} onChange={handleFormChange} style={{ resize: 'vertical' }} />
            </div>

            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-ghost" onClick={() => setShowForm(false)}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Creating...' : '🧾 Create Invoice'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Invoices Table */}
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Customer</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Date</th>
                <th>Due Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {fetchingInvoices ? (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: 'var(--text2)' }}>Loading...</td></tr>
              ) : invoices.length === 0 ? (
                <tr><td colSpan={7}><div className="empty-state"><div className="icon">🧾</div><p>No invoices yet. Generate your first one!</p></div></td></tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv._id}>
                    <td><span style={{ fontFamily: 'Space Mono, monospace', fontSize: 13, fontWeight: 600, color: 'var(--accent2)' }}>{inv.invoiceNumber}</span></td>
                    <td>
                      <div style={{ fontSize: 14, fontWeight: 500 }}>{inv.customer?.name || 'N/A'}</div>
                      <div style={{ fontSize: 12, color: 'var(--text2)' }}>{inv.customer?.company}</div>
                    </td>
                    <td style={{ fontWeight: 600, color: 'var(--success)' }}>${inv.totalAmount?.toLocaleString()}</td>
                    <td><span style={{ fontSize: 12, fontWeight: 600, color: statusColors[inv.status] || 'var(--text2)' }}>● {inv.status}</span></td>
                    <td style={{ fontSize: 13, color: 'var(--text2)' }}>{new Date(inv.createdAt).toLocaleDateString()}</td>
                    <td style={{ fontSize: 13, color: 'var(--text2)' }}>{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : '—'}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-success btn-sm" onClick={() => invoicesAPI.downloadPDF(inv._id, inv.invoiceNumber)}>
                          ⬇ PDF
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(inv._id)}>🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}

export default withAuth(InvoicePage);
