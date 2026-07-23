import React, { useState } from 'react';
import { PlusCircle, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { createExpense, updateExpense } from '../api/expenseApi';

const CATEGORIES = [
  'Food & Dining', 'Transportation', 'Shopping', 'Entertainment',
  'Healthcare', 'Utilities', 'Housing', 'Education', 'Travel',
  'Subscriptions', 'Personal Care', 'Investment', 'Other',
];

const ExpenseForm = ({ onSuccess, editData, onCancel }) => {
  const [form, setForm] = useState({
    title: editData?.title || '',
    amount: editData?.amount || '',
    category: editData?.category || '',
    description: editData?.description || '',
    date: editData?.date?.split('T')[0] || new Date().toISOString().split('T')[0],
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.amount || !form.category || !form.date) {
      toast.error('Please fill all required fields');
      return;
    }
    setLoading(true);
    try {
      if (editData) {
      await updateExpense(editData.id, { ...form });
        toast.success('Expense updated!');
      } else {
      await createExpense({ ...form });
        toast.success('Expense added!');
        setForm({ title: '', amount: '', category: '', description: '', date: new Date().toISOString().split('T')[0] });
      }
      onSuccess?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.card}>
      <div style={styles.header}>
        <h2 style={styles.title}>{editData ? 'Edit Expense' : 'Add New Expense'}</h2>
        {onCancel && (
          <button onClick={onCancel} style={styles.closeBtn}><X size={18} /></button>
        )}
      </div>
      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.row}>
          <div style={styles.field}>
            <label style={styles.label}>Title *</label>
            <input
              style={styles.input}
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="e.g. Grocery shopping"
              required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Amount ($) *</label>
            <input
              style={styles.input}
              name="amount"
              type="number"
              step="0.01"
              min="0.01"
              value={form.amount}
              onChange={handleChange}
              placeholder="0.00"
              required
            />
          </div>
        </div>
        <div style={styles.row}>
          <div style={styles.field}>
            <label style={styles.label}>Category *</label>
            <select style={styles.input} name="category" value={form.category} onChange={handleChange} required>
              <option value="">Select category</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Date *</label>
            <input
              style={styles.input}
              name="date"
              type="date"
              value={form.date}
              onChange={handleChange}
              required
            />
          </div>
        </div>
        <div style={styles.field}>
          <label style={styles.label}>Description (optional)</label>
          <textarea
            style={{ ...styles.input, height: '80px', resize: 'vertical' }}
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Additional notes..."
          />
        </div>
        <button type="submit" style={styles.submitBtn} disabled={loading}>
          <PlusCircle size={18} />
          {loading ? 'Saving...' : editData ? 'Update Expense' : 'Add Expense'}
        </button>
      </form>
    </div>
  );
};

const styles = {
  card: {
    background: '#fff',
    borderRadius: '16px',
    padding: '2rem',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
    border: '1px solid #e2e8f0',
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' },
  title: { fontSize: '1.25rem', fontWeight: 600, color: '#1e293b' },
  closeBtn: { background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', padding: '4px' },
  form: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  row: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' },
  field: { display: 'flex', flexDirection: 'column', gap: '0.375rem' },
  label: { fontSize: '0.8rem', fontWeight: 500, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.05em' },
  input: {
    padding: '0.625rem 0.875rem',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '0.9rem',
    color: '#1e293b',
    outline: 'none',
    fontFamily: 'inherit',
    transition: 'border-color 0.15s',
    background: '#f8fafc',
    width: '100%',
  },
  submitBtn: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5rem',
    padding: '0.75rem',
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '0.95rem',
    fontWeight: 600,
    cursor: 'pointer',
    marginTop: '0.5rem',
    transition: 'opacity 0.15s',
  },
};

export default ExpenseForm;
