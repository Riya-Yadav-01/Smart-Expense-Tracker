import React, { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Dashboard from './components/Dashboard';
import ExpenseList from './components/ExpenseList';
import ExpenseForm from './components/ExpenseForm';
import AIReport from './components/AIReport';
import AuthPage from './components/AuthPage';

const AppContent = () => {
  const { user, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [refreshKey, setRefreshKey] = useState(0);

  if (loading) {
    return (
      <div style={styles.loadingScreen}>
        <div style={styles.loadingSpinner} />
        <p style={{ color: '#94a3b8', marginTop: '1rem' }}>Loading...</p>
      </div>
    );
  }

  if (!user) return <AuthPage />;

  const handleExpenseAdded = () => {
    setRefreshKey((k) => k + 1);
    setActiveTab('expenses');
  };

  const renderTab = () => {
    switch (activeTab) {
      case 'dashboard': return <Dashboard key={refreshKey} />;
      case 'expenses':  return <ExpenseList key={refreshKey} />;
      case 'add':       return <ExpenseForm onSuccess={handleExpenseAdded} />;
      case 'report':    return <AIReport />;
      default:          return <Dashboard />;
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f1f5f9' }}>
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main style={styles.main}>
        <div style={styles.container}>
          {renderTab()}
        </div>
      </main>
    </div>
  );
};

const App = () => (
  <AuthProvider>
    <Toaster
      position="top-right"
      toastOptions={{ duration: 3000, style: { borderRadius: '10px', fontSize: '0.875rem' } }}
    />
    <AppContent />
  </AuthProvider>
);

const styles = {
  loadingScreen: {
    minHeight: '100vh', display: 'flex',
    flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    background: '#f1f5f9',
  },
  loadingSpinner: {
    width: '40px', height: '40px',
    border: '3px solid #e2e8f0',
    borderTop: '3px solid #6366f1',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  main: { padding: '2rem 1rem' },
  container: { maxWidth: '1200px', margin: '0 auto' },
};

export default App;
