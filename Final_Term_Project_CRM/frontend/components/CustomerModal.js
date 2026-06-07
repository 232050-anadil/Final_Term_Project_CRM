import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { customersAPI } from '../lib/api';

const EMPTY_FORM = {
  name: '', email: '', phone: '', company: '',
  address: '', status: 'Lead', services: '', notes: '',
};

export default function CustomerModal({ customer, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const isEdit = !!customer;

  useEffect(() => {
    if (customer) {
      setForm({
        ...customer,
        services: Array.isArray(customer.services) ? customer.services.join(', ') : '',
      });
    }
  }, [customer]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.phone) {
      return toast.error('Name, email, and phone are required.');
    }

    setLoading(true);
    const payload = {
      ...form,
      services: form.services ? form.services.split(',').map((s) => s.trim()).filter(Boolean) : [],
    };

    try {
      if (isEdit) {
        await customersAPI.update(customer._id, payload);
        toast.success('Customer updated successfully!');
      } else {
        await customersAPI.create(payload);
        toast.success('Customer added successfully!');
      }
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Operation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{isEdit ? '✏️ Edit Customer' : '➕ Add New Customer'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="grid-2">
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input name="name" className="form-input" placeholder="Ahmed Khan" value={form.name} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input name="email" type="email" className="form-input" placeholder="email@company.com" value={form.email} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Phone *</label>
              <input name="phone" className="form-input" placeholder="0300-1234567" value={form.phone} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Company</label>
              <input name="company" className="form-input" placeholder="Company name" value={form.company} onChange={handleChange} />
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select name="status" className="form-input" value={form.status} onChange={handleChange}>
                <option value="Lead">Lead</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Services (comma-separated)</label>
              <input name="services" className="form-input" placeholder="Web Dev, SEO, Design" value={form.services} onChange={handleChange} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Address</label>
            <input name="address" className="form-input" placeholder="City, Country" value={form.address} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label className="form-label">Notes</label>
            <textarea name="notes" className="form-input" rows={3} placeholder="Additional notes..." value={form.notes} onChange={handleChange} style={{ resize: 'vertical' }} />
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', marginTop: 8 }}>
            <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Customer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
