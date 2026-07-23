import React, { useState, useEffect, useCallback } from 'react';
import { Trash2, Edit2, Search, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { getExpenses, deleteExpense } from '../api/expenseApi';
import ExpenseForm from './ExpenseForm';

const CATEGORY_COLORS = {
  'Food & Dining': '#f59e0b',
  'Transportation': '#3b82f6',
  'Shopping': '#ec4899',
  'Entertainment': '#8b5cf6',
  'Healthcare': '#ef4444',
  'Utilities': '#06b6d4',
  'Housing': '#10b981',
  'Education': '#6366f1',
  'Travel': '#f97316',
  'Subscriptions': '#14b8a6',
  'Personal Care': '#a855f7',
  'Investment': '#22c55e',
  'Other': '#94a3b8',
};

const ExpenseList = () => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [editExpense, setEditExpense] = useState(null);

  const fetchExpenses = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getExpenses({ });
      setExpenses(res.data.data);
    } catch {
      toast.error('Failed to load expenses');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      await deleteExpense(id);
      toast.success('Expense deleted');
      fetchExpenses();
    } catch {
      toast.error('Failed to delete');
    }
  };

  const filtered = expenses.filter((e) => {
    const matchSearch = e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCategory ? e.category === filterCategory : true;
    return matchSearch && matchCat;
  });

  const categories = [...new Set(expenses.map((e) => e.category))];

  if (editExpense) {
    return (
      <ExpenseForm
        editData={editExpense}
        onSuccess={() => { setEditExpense(null); fetchExpenses(); }}
        onCancel={() => setEditExpense(null)}
      />
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.toolbar}>
        <div style={styles.searchBox}>
          <Search size={16} color="#94a3b8" />
          <input
            style={styles.searchInput}
            placeholder="Search expenses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div style={styles.filterBox}>
          <Filter size={16} color="#94a3b8" />
          <select style={styles.filterSelect} value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {loading ? (
        <div style={styles.center}>Loading expenses...</div>
      ) : filtered.length === 0 ? (
        <div style={styles.empty}>
          <p style={{ color: '#94a3b8', fontSize: '1rem' }}>No expenses found. Add your first expense!</p>
        </div>
      ) : (
        <div style={styles.list}>
          {filtered.map((expense) => (
            <div key={expense.id} style={styles.item}>
              <div style={{ ...styles.categoryDot, background: CATEGORY_COLORS[expense.category] || '#94a3b8' }} />
              <div style={styles.itemInfo}>
                <div style={styles.itemTitle}>{expense.title}</div>
                <div style={styles.itemMeta}>
                  <span style={{ ...styles.categoryBadge, background: (CATEGORY_COLORS[expense.category] || '#94a3b8') + '20', color: CATEGORY_COLORS[expense.category] || '#94a3b8' }}>
                    {expense.category}
                  </span>
                  <span style={styles.date}>{new Date(expense.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  {expense.description && <span style={styles.desc}>{expense.description}</span>}
                </div>
              </div>
              <div style={styles.itemRight}>
                <span style={styles.amount}>${parseFloat(expense.amount).toFixed(2)}</span>
                <div style={styles.actions}>
                  <button style={styles.editBtn} onClick={() => setEditExpense(expense)} title="Edit">
                    <Edit2 size={15} />
                  </button>
                  <button style={styles.deleteBtn} onClick={() => handleDelete(expense.id)} title="Delete">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  toolbar: { display: 'flex', gap: '1rem', flexWrap: 'wrap' },
  searchBox: { display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '0.5rem 1rem', flex: 1, minWidth: '200px' },
  searchInput: { border: 'none', outline: 'none', fontSize: '0.875rem', color: '#1e293b', width: '100%', background: 'transparent' },
  filterBox: { display: 'flex', alignItems: 'center', gap: '0.5rem', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '0.5rem 1rem' },
  filterSelect: { border: 'none', outline: 'none', fontSize: '0.875rem', color: '#1e293b', background: 'transparent', cursor: 'pointer' },
  center: { textAlign: 'center', padding: '3rem', color: '#94a3b8' },
  empty: { textAlign: 'center', padding: '3rem', background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0' },
  list: { display: 'flex', flexDirection: 'column', gap: '0.5rem' },
  item: { display: 'flex', alignItems: 'center', gap: '1rem', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '1rem 1.25rem', transition: 'box-shadow 0.15s' },
  categoryDot: { width: '10px', height: '10px', borderRadius: '50%', flexShrink: 0 },
  itemInfo: { flex: 1, minWidth: 0 },
  itemTitle: { fontWeight: 600, fontSize: '0.95rem', color: '#1e293b', marginBottom: '0.25rem' },
  itemMeta: { display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' },
  categoryBadge: { fontSize: '0.75rem', fontWeight: 500, padding: '0.2rem 0.6rem', borderRadius: '20px' },
  date: { fontSize: '0.78rem', color: '#94a3b8' },
  desc: { fontSize: '0.78rem', color: '#64748b', fontStyle: 'italic' },
  itemRight: { display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 },
  amount: { fontSize: '1.05rem', fontWeight: 700, color: '#1e293b' },
  actions: { display: 'flex', gap: '0.25rem' },
  editBtn: { background: '#eef2ff', border: 'none', borderRadius: '7px', padding: '6px', cursor: 'pointer', color: '#6366f1', display: 'flex' },
  deleteBtn: { background: '#fef2f2', border: 'none', borderRadius: '7px', padding: '6px', cursor: 'pointer', color: '#ef4444', display: 'flex' },
};

export default ExpenseList;
