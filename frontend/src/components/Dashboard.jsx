import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { DollarSign, TrendingUp, ShoppingCart, Calendar } from 'lucide-react';
import { getSummary } from '../api/expenseApi';
import toast from 'react-hot-toast';

const COLORS = ['#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981','#3b82f6','#f97316','#14b8a6','#ef4444','#22c55e','#06b6d4','#a855f7','#94a3b8'];

const StatCard = ({ icon: Icon, label, value, color, sub }) => (
  <div style={styles.statCard}>
    <div style={{ ...styles.iconBox, background: color + '15' }}>
      <Icon size={22} color={color} />
    </div>
    <div>
      <div style={styles.statLabel}>{label}</div>
      <div style={styles.statValue}>{value}</div>
      {sub && <div style={styles.statSub}>{sub}</div>}
    </div>
  </div>
);

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSummary()
      .then((res) => setSummary(res.data.data))
      .catch(() => toast.error('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={styles.center}>Loading dashboard...</div>;
  if (!summary) return null;

  const pieData = summary.byCategory.map((c, i) => ({
    name: c.category,
    value: parseFloat(c.total),
    color: COLORS[i % COLORS.length],
  }));

  const barData = [...summary.byMonth].reverse().map((m) => ({
    month: m.month,
    amount: parseFloat(m.total),
  }));

  const topCategory = summary.byCategory[0];
  const avgMonthly = summary.byMonth.length > 0
    ? (summary.byMonth.reduce((s, m) => s + parseFloat(m.total), 0) / summary.byMonth.length).toFixed(2)
    : 0;

  return (
    <div style={styles.container}>
      <div style={styles.statsGrid}>
        <StatCard icon={DollarSign} label="Total Spent" value={`$${parseFloat(summary.total.total).toFixed(2)}`} color="#6366f1" sub={`${summary.total.count} transactions`} />
        <StatCard icon={ShoppingCart} label="Top Category" value={topCategory?.category || 'N/A'} color="#f59e0b" sub={topCategory ? `$${parseFloat(topCategory.total).toFixed(2)}` : ''} />
        <StatCard icon={TrendingUp} label="Avg Monthly" value={`$${avgMonthly}`} color="#10b981" sub={`${summary.byMonth.length} months`} />
        <StatCard icon={Calendar} label="Categories Used" value={summary.byCategory.length} color="#3b82f6" sub="unique categories" />
      </div>

      <div style={styles.chartsGrid}>
        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Spending by Category</h3>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} dataKey="value">
                  {pieData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : <p style={styles.noData}>No data yet</p>}
        </div>

        <div style={styles.chartCard}>
          <h3 style={styles.chartTitle}>Monthly Spending</h3>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip formatter={(v) => `$${v.toFixed(2)}`} />
                <Bar dataKey="amount" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <p style={styles.noData}>No data yet</p>}
        </div>
      </div>

      <div style={styles.chartCard}>
        <h3 style={styles.chartTitle}>Category Breakdown</h3>
        <div style={styles.catList}>
          {summary.byCategory.map((c, i) => {
            const pct = summary.total.total > 0 ? ((parseFloat(c.total) / parseFloat(summary.total.total)) * 100).toFixed(1) : 0;
            return (
              <div key={c.category} style={styles.catRow}>
                <div style={{ ...styles.catDot, background: COLORS[i % COLORS.length] }} />
                <span style={styles.catName}>{c.category}</span>
                <div style={styles.catBar}>
                  <div style={{ ...styles.catBarFill, width: `${pct}%`, background: COLORS[i % COLORS.length] }} />
                </div>
                <span style={styles.catPct}>{pct}%</span>
                <span style={styles.catTotal}>${parseFloat(c.total).toFixed(2)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '1.5rem' },
  center: { textAlign: 'center', padding: '3rem', color: '#94a3b8' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' },
  statCard: { background: '#fff', borderRadius: '14px', padding: '1.25rem 1.5rem', border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: '1rem' },
  iconBox: { borderRadius: '12px', padding: '0.75rem', display: 'flex', flexShrink: 0 },
  statLabel: { fontSize: '0.78rem', fontWeight: 500, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.25rem' },
  statValue: { fontSize: '1.5rem', fontWeight: 700, color: '#1e293b' },
  statSub: { fontSize: '0.75rem', color: '#94a3b8', marginTop: '0.15rem' },
  chartsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1rem' },
  chartCard: { background: '#fff', borderRadius: '14px', padding: '1.5rem', border: '1px solid #e2e8f0' },
  chartTitle: { fontSize: '1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1rem' },
  noData: { color: '#94a3b8', textAlign: 'center', padding: '2rem' },
  catList: { display: 'flex', flexDirection: 'column', gap: '0.75rem' },
  catRow: { display: 'flex', alignItems: 'center', gap: '0.75rem' },
  catDot: { width: '10px', height: '10px', borderRadius: '50%', flexShrink: 0 },
  catName: { fontSize: '0.85rem', color: '#475569', width: '140px', flexShrink: 0 },
  catBar: { flex: 1, height: '8px', background: '#f1f5f9', borderRadius: '4px', overflow: 'hidden' },
  catBarFill: { height: '100%', borderRadius: '4px', transition: 'width 0.5s ease' },
  catPct: { fontSize: '0.8rem', color: '#64748b', width: '40px', textAlign: 'right' },
  catTotal: { fontSize: '0.85rem', fontWeight: 600, color: '#1e293b', width: '80px', textAlign: 'right' },
};

export default Dashboard;
