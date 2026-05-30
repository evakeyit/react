import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import Alert from '../components/Alert';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.dashboard
      .stats()
      .then(setStats)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const cards = stats
    ? [
        { label: 'Products', value: stats.products, link: '/products', color: 'blue' },
        { label: 'Warehouses', value: stats.warehouses, link: '/warehouses', color: 'green' },
        {
          label: 'Transactions',
          value: stats.transactions,
          link: '/transactions',
          color: 'purple',
        },
        { label: 'Low stock items', value: stats.lowStock, link: '/products', color: 'amber' },
        {
          label: 'Inventory value',
          value: `$${Number(stats.inventoryValue).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}`,
          link: '/products',
          color: 'teal',
        },
      ]
    : [];

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p className="page-subtitle">Overview of your stock operations</p>
        </div>
      </header>
      <Alert message={error} onClose={() => setError('')} />
      {loading ? (
        <div className="loading-inline">
          <div className="spinner" />
        </div>
      ) : (
        <div className="stats-grid">
          {cards.map((card) => (
            <Link key={card.label} to={card.link} className={`stat-card stat-${card.color}`}>
              <span className="stat-label">{card.label}</span>
              <span className="stat-value">{card.value}</span>
            </Link>
          ))}
        </div>
      )}
      <section className="quick-actions card">
        <h2>Quick actions</h2>
        <div className="action-buttons">
          <Link to="/products" className="btn btn-secondary">
            Manage products
          </Link>
          <Link to="/warehouses" className="btn btn-secondary">
            Manage warehouses
          </Link>
          <Link to="/transactions" className="btn btn-secondary">
            Record transaction
          </Link>
          <Link to="/reports/daily" className="btn btn-primary">
            Generate report
          </Link>
        </div>
      </section>
    </div>
  );
}
