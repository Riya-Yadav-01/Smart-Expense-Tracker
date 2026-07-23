import React, { useState, useEffect } from 'react';
import { Sparkles, TrendingUp, AlertTriangle, Lightbulb, Activity, ChevronRight, RefreshCw } from 'lucide-react';
import toast from 'react-hot-toast';
import { generateReport, getLatestReport } from '../api/expenseApi';

const ScoreGauge = ({ score, label }) => {
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : score >= 25 ? '#f97316' : '#ef4444';
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;
  return (
    <div style={styles.gaugeWrap}>
      <svg width="130" height="130" viewBox="0 0 110 110">
        <circle cx="55" cy="55" r="45" fill="none" stroke="#f1f5f9" strokeWidth="10" />
        <circle cx="55" cy="55" r="45" fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={circumference} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 55 55)" style={{ transition: 'stroke-dashoffset 1s ease' }} />
        <text x="55" y="50" textAnchor="middle" fontSize="20" fontWeight="700" fill={color}>{score}</text>
        <text x="55" y="67" textAnchor="middle" fontSize="9" fill="#94a3b8">/100</text>
      </svg>
      <div style={{ ...styles.scoreLabel, color }}>{label}</div>
    </div>
  );
};

const PatternCard = ({ pattern }) => {
  const colors = { warning: { bg: '#fef3c7', border: '#fde68a', text: '#92400e', icon: '#f59e0b' }, info: { bg: '#eff6ff', border: '#bfdbfe', text: '#1e40af', icon: '#3b82f6' }, success: { bg: '#ecfdf5', border: '#a7f3d0', text: '#065f46', icon: '#10b981' } };
  const c = colors[pattern.type] || colors.info;
  return (
    <div style={{ ...styles.patternCard, background: c.bg, borderColor: c.border }}>
      <Activity size={16} color={c.icon} style={{ flexShrink: 0, marginTop: 2 }} />
      <div>
        <div style={{ fontWeight: 600, fontSize: '0.9rem', color: c.text, marginBottom: '0.25rem' }}>{pattern.title}</div>
        <div style={{ fontSize: '0.85rem', color: c.text, opacity: 0.85 }}>{pattern.description}</div>
      </div>
    </div>
  );
};

const SuggestionCard = ({ suggestion }) => {
  const priority = { high: { color: '#ef4444', bg: '#fef2f2' }, medium: { color: '#f59e0b', bg: '#fffbeb' }, low: { color: '#10b981', bg: '#ecfdf5' } };
  const p = priority[suggestion.priority] || priority.medium;
  return (
    <div style={styles.suggestionCard}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
        <Lightbulb size={18} color="#6366f1" style={{ flexShrink: 0, marginTop: 2 }} />
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
            <span style={{ fontWeight: 600, fontSize: '0.9rem', color: '#1e293b' }}>{suggestion.title}</span>
            <span style={{ fontSize: '0.7rem', fontWeight: 600, padding: '0.15rem 0.5rem', borderRadius: '20px', background: p.bg, color: p.color, textTransform: 'uppercase' }}>{suggestion.priority}</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.5 }}>{suggestion.description}</p>
          {suggestion.potentialSaving && suggestion.potentialSaving !== 'N/A' && (
            <div style={{ marginTop: '0.5rem', fontSize: '0.8rem', color: '#10b981', fontWeight: 500 }}>
              💰 Potential saving: {suggestion.potentialSaving}
            </div>
          )}
        </div>
        <ChevronRight size={16} color="#cbd5e1" />
      </div>
    </div>
  );
};

const AIReport = () => {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    getLatestReport()
      .then((res) => { if (res.data.data) setReport(res.data.data.report_data); })
      .catch(() => {})
      .finally(() => setChecking(false));
  }, []);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const res = await generateReport();
      setReport(res.data.data);
      toast.success('AI Report generated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate report. Check your API key.');
    } finally {
      setLoading(false);
    }
  };

  if (checking) return <div style={styles.center}>Loading...</div>;

  const insights = report?.insights;

  return (
    <div style={styles.container}>
      <div style={styles.headerCard}>
        <div style={styles.headerLeft}>
          <div style={styles.aiIcon}><Sparkles size={22} color="#fff" /></div>
          <div>
            <h2 style={styles.headerTitle}>AI Financial Insights</h2>
            <p style={styles.headerSub}>Powered by Gemini AI — personalized analysis of your spending</p>
          </div>
        </div>
        <button onClick={handleGenerate} disabled={loading} style={styles.generateBtn}>
          <RefreshCw size={16} style={{ animation: loading ? 'spin 1s linear infinite' : 'none' }} />
          {loading ? 'Analyzing...' : insights ? 'Regenerate Report' : 'Generate Report'}
        </button>
      </div>

      {loading && (
        <div style={styles.loadingCard}>
          <div style={styles.loadingDots}>
            <span /><span /><span />
          </div>
          <p style={{ color: '#64748b', fontSize: '0.95rem' }}>AI is analyzing your expenses...</p>
          <p style={{ color: '#94a3b8', fontSize: '0.82rem' }}>This may take a few seconds</p>
        </div>
      )}

      {!loading && insights && (
        <div style={styles.reportGrid}>
          {/* Health Score */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Financial Health Score</h3>
            <div style={styles.scoreWrap}>
              <ScoreGauge score={insights.healthScore?.score || 0} label={insights.healthScore?.label || ''} />
              <div style={styles.scoreReason}>
                <p style={{ color: '#475569', fontSize: '0.9rem', lineHeight: 1.6 }}>{insights.healthScore?.reason}</p>
              </div>
            </div>
          </div>

          {/* Overview */}
          <div style={styles.section}>
            <h3 style={styles.sectionTitle}>Overview</h3>
            <p style={styles.overviewText}>{insights.overview}</p>
            <div style={styles.trendBox}>
              <TrendingUp size={16} color="#6366f1" />
              <p style={{ color: '#475569', fontSize: '0.88rem', lineHeight: 1.5 }}>{insights.monthlyTrend}</p>
            </div>
          </div>

          {/* Patterns */}
          {insights.patterns?.length > 0 && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Spending Patterns</h3>
              <div style={styles.cardList}>
                {insights.patterns.map((p, i) => <PatternCard key={i} pattern={p} />)}
              </div>
            </div>
          )}

          {/* Suggestions */}
          {insights.suggestions?.length > 0 && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Smart Suggestions</h3>
              <div style={styles.cardList}>
                {insights.suggestions.map((s, i) => <SuggestionCard key={i} suggestion={s} />)}
              </div>
            </div>
          )}

          {/* Anomalies */}
          {insights.anomalies?.length > 0 && (
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>Anomalies Detected</h3>
              <div style={styles.cardList}>
                {insights.anomalies.map((a, i) => (
                  <div key={i} style={styles.anomalyCard}>
                    <AlertTriangle size={16} color="#ef4444" style={{ flexShrink: 0 }} />
                    <div>
                      <p style={{ fontSize: '0.88rem', color: '#7f1d1d', fontWeight: 500 }}>{a.description}</p>
                      {a.amount && <p style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.25rem' }}>${a.amount} · {a.category} · {a.date}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Budget Advice */}
          <div style={styles.budgetCard}>
            <h3 style={{ ...styles.sectionTitle, color: '#fff', marginBottom: '0.75rem' }}>Budget Advice</h3>
            <p style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.9rem', lineHeight: 1.7 }}>{insights.budgetAdvice}</p>
          </div>
        </div>
      )}

      {!loading && !insights && (
        <div style={styles.emptyState}>
          <Sparkles size={48} color="#c7d2fe" />
          <h3 style={{ color: '#475569', marginTop: '1rem' }}>No report generated yet</h3>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '0.5rem' }}>Add some expenses and click "Generate Report" to get AI insights.</p>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: { display: 'flex', flexDirection: 'column', gap: '1.5rem' },
  center: { textAlign: 'center', padding: '3rem', color: '#94a3b8' },
  headerCard: { background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', borderRadius: '16px', padding: '1.5rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' },
  headerLeft: { display: 'flex', alignItems: 'center', gap: '1rem' },
  aiIcon: { background: 'rgba(255,255,255,0.2)', borderRadius: '12px', padding: '0.75rem', display: 'flex' },
  headerTitle: { fontSize: '1.25rem', fontWeight: 700, color: '#fff' },
  headerSub: { fontSize: '0.85rem', color: 'rgba(255,255,255,0.8)', marginTop: '0.2rem' },
  generateBtn: { display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.625rem 1.25rem', background: '#fff', color: '#6366f1', border: 'none', borderRadius: '10px', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' },
  loadingCard: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '3rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' },
  loadingDots: { display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' },
  reportGrid: { display: 'flex', flexDirection: 'column', gap: '1rem' },
  section: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '1.5rem' },
  sectionTitle: { fontSize: '1rem', fontWeight: 600, color: '#1e293b', marginBottom: '1rem' },
  scoreWrap: { display: 'flex', alignItems: 'center', gap: '2rem', flexWrap: 'wrap' },
  gaugeWrap: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' },
  scoreLabel: { fontSize: '0.875rem', fontWeight: 600 },
  scoreReason: { flex: 1 },
  overviewText: { fontSize: '0.95rem', color: '#475569', lineHeight: 1.7, marginBottom: '1rem' },
  trendBox: { display: 'flex', gap: '0.5rem', alignItems: 'flex-start', background: '#f8fafc', borderRadius: '8px', padding: '0.75rem' },
  cardList: { display: 'flex', flexDirection: 'column', gap: '0.625rem' },
  patternCard: { display: 'flex', gap: '0.75rem', padding: '0.875rem', borderRadius: '10px', border: '1px solid' },
  suggestionCard: { padding: '1rem', background: '#f8fafc', borderRadius: '10px', border: '1px solid #e2e8f0' },
  anomalyCard: { display: 'flex', gap: '0.75rem', padding: '0.875rem', background: '#fef2f2', borderRadius: '10px', border: '1px solid #fecaca' },
  budgetCard: { background: 'linear-gradient(135deg, #1e293b, #334155)', borderRadius: '14px', padding: '1.5rem' },
  emptyState: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '4rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' },
};

export default AIReport;
