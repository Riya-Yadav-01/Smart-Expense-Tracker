import React from 'react';
import { TrendingUp, BarChart2, PlusCircle, FileText, LogOut, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const Navbar = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart2 },
    { id: 'expenses', label: 'Expenses', icon: TrendingUp },
    { id: 'add', label: 'Add Expense', icon: PlusCircle },
    { id: 'report', label: 'AI Report', icon: FileText },
  ];

  const handleLogout = () => {
    logout();
    toast.success('Logged out successfully');
  };

  return (
    <nav style={styles.nav}>
      <div style={styles.brand}>
        <TrendingUp size={22} color="#6366f1" />
        <span style={styles.brandText}>SmartSpend</span>
      </div>

      <div style={styles.tabs}>
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            style={{ ...styles.tab, ...(activeTab === id ? styles.activeTab : {}) }}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={15} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      <div style={styles.userSection}>
        <div style={styles.userInfo}>
          <div style={styles.avatar}>
            <User size={14} color="#6366f1" />
          </div>
          <span style={styles.userName}>{user?.name}</span>
        </div>
        <button style={styles.logoutBtn} onClick={handleLogout} title="Logout">
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
};

const styles = {
  nav: {
    background: '#fff',
    borderBottom: '1px solid #e2e8f0',
    padding: '0 1.5rem',
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
    height: '64px',
    position: 'sticky',
    top: 0,
    zIndex: 100,
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
  },
  brand: {
    display: 'flex', alignItems: 'center',
    gap: '0.5rem', flexShrink: 0,
  },
  brandText: {
    fontSize: '1.2rem', fontWeight: 700,
    background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
  },
  tabs: { display: 'flex', gap: '0.2rem', flex: 1, overflowX: 'auto' },
  tab: {
    display: 'flex', alignItems: 'center', gap: '0.4rem',
    padding: '0.5rem 0.875rem', border: 'none',
    background: 'transparent', color: '#64748b',
    fontSize: '0.85rem', fontWeight: 500,
    borderRadius: '8px', cursor: 'pointer',
    transition: 'all 0.15s', whiteSpace: 'nowrap',
    fontFamily: 'inherit',
  },
  activeTab: { background: '#eef2ff', color: '#6366f1' },
  userSection: {
    display: 'flex', alignItems: 'center',
    gap: '0.75rem', flexShrink: 0,
  },
  userInfo: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  avatar: {
    width: '30px', height: '30px',
    background: '#eef2ff', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  userName: { fontSize: '0.875rem', fontWeight: 500, color: '#475569' },
  logoutBtn: {
    display: 'flex', alignItems: 'center', gap: '0.35rem',
    padding: '0.45rem 0.875rem',
    background: '#fef2f2', color: '#ef4444',
    border: '1px solid #fecaca', borderRadius: '8px',
    fontSize: '0.8rem', fontWeight: 500,
    cursor: 'pointer', fontFamily: 'inherit',
    transition: 'all 0.15s',
  },
};

export default Navbar;
