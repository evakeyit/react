import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { api } from '../api/client';
import Alert from '../components/Alert';

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function daysAgoISO(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function formatDateTime(value) {
  if (!value) return '—';
  return new Date(value).toLocaleString();
}

function formatMoney(n) {
  return `$${Number(n).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatPeriod(report) {
  if (!report) return '';
  if (report.isSingleDay) return report.startDate;
  return `${report.startDate} → ${report.endDate}`;
}

export default function DailyReport() {
  const { user } = useAuth();
  const [startDate, setStartDate] = useState(daysAgoISO(7));
  const [endDate, setEndDate] = useState(todayISO());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const generate = async (e) => {
    e?.preventDefault();
    setError('');

    if (!startDate || !endDate) {
      setError('Please enter both start date and end date.');
      return;
    }
    if (startDate > endDate) {
      setError('Start date cannot be after end date.');
      return;
    }

    setLoading(true);
    try {
      const data = await api.reports.range(startDate, endDate);
      setReport(data);
    } catch (err) {
      setError(err.message);
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => window.print();

  const s = report?.summary;
  const periodLabel = report?.isSingleDay ? 'on this date' : 'in this period';

  return (
    <div className="page daily-report-page">
      <header className="page-header no-print">
        <div>
          <h1>Stock report</h1>
          <p className="page-subtitle">Generate a report by selecting a date range</p>
        </div>
      </header>

      <form className="report-filters card no-print" onSubmit={generate}>
        <div className="report-toolbar">
          <label className="report-date-label">
            Start date
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              max={endDate || todayISO()}
              required
            />
          </label>
          <label className="report-date-label">
            End date
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              min={startDate}
              max={todayISO()}
              required
            />
          </label>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? 'Generating...' : 'Generate report'}
          </button>
          {report && (
            <button type="button" className="btn btn-secondary" onClick={handlePrint}>
              Print / PDF
            </button>
          )}
        </div>
        <p className="report-hint">
          Choose a starting date and ending date, then click <strong>Generate report</strong>.
          Use the same date for both fields to get a single-day report.
        </p>
      </form>

      <Alert message={error} onClose={() => setError('')} />

      {loading && (
        <div className="loading-inline">
          <div className="spinner" />
        </div>
      )}

      {!loading && report && (
        <article className="report-document card">
          <header className="report-letterhead">
            <div>
              <span className="report-brand">SMS</span>
              <h2>
                {report.isSingleDay ? 'Daily Stock Report' : 'Stock Report (Date Range)'}
              </h2>
            </div>
            <div className="report-meta">
              <p>
                <strong>Period:</strong> {formatPeriod(report)}
              </p>
              <p>
                <strong>Generated:</strong> {formatDateTime(report.generatedAt)}
              </p>
              <p>
                <strong>Prepared by:</strong> {user?.name} ({user?.email})
              </p>
            </div>
          </header>

          <section className="report-section">
            <h3>Executive summary</h3>
            <div className="report-summary-grid">
              <div className="report-summary-item">
                <span>Transactions {periodLabel}</span>
                <strong>{s.transactions.count}</strong>
              </div>
              <div className="report-summary-item">
                <span>Stock IN (units)</span>
                <strong>{s.transactions.stockIn}</strong>
              </div>
              <div className="report-summary-item">
                <span>Stock OUT (units)</span>
                <strong>{s.transactions.stockOut}</strong>
              </div>
              <div className="report-summary-item">
                <span>Transfers (units)</span>
                <strong>{s.transactions.transfers}</strong>
              </div>
              <div className="report-summary-item">
                <span>Total products</span>
                <strong>{s.inventory.productCount}</strong>
              </div>
              <div className="report-summary-item">
                <span>Units on hand (current)</span>
                <strong>{s.inventory.totalUnits}</strong>
              </div>
              <div className="report-summary-item">
                <span>Inventory value (current)</span>
                <strong>{formatMoney(s.inventory.totalValue)}</strong>
              </div>
              <div className="report-summary-item">
                <span>Low stock items</span>
                <strong className={s.inventory.lowStockCount > 0 ? 'text-warning' : ''}>
                  {s.inventory.lowStockCount}
                </strong>
              </div>
              <div className="report-summary-item">
                <span>Warehouses</span>
                <strong>{s.warehouses}</strong>
              </div>
              <div className="report-summary-item">
                <span>Products received {periodLabel}</span>
                <strong>{s.productsReceivedInRange}</strong>
              </div>
            </div>
          </section>

          <section className="report-section">
            <h3>Transactions — {formatPeriod(report)}</h3>
            {report.transactions.length === 0 ? (
              <p className="report-empty">No stock transactions recorded for this period.</p>
            ) : (
              <table className="data-table report-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Date & time</th>
                    <th>Type</th>
                    <th>Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {report.transactions.map((t) => (
                    <tr key={t.transactionId}>
                      <td>#{t.transactionId}</td>
                      <td>{formatDateTime(t.transactionDate)}</td>
                      <td>{t.transactionType}</td>
                      <td>{t.quantityMoved}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>

          {report.lowStockProducts.length > 0 && (
            <section className="report-section">
              <h3>Low stock alert (&lt; 10 units)</h3>
              <table className="data-table report-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Product</th>
                    <th>Stock</th>
                    <th>Unit price</th>
                  </tr>
                </thead>
                <tbody>
                  {report.lowStockProducts.map((p) => (
                    <tr key={p.productCode}>
                      <td>{p.productCode}</td>
                      <td>{p.productName}</td>
                      <td>{p.quantityInStock}</td>
                      <td>{formatMoney(p.unitPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {report.productsReceivedInRange.length > 0 && (
            <section className="report-section">
              <h3>Products received — {formatPeriod(report)}</h3>
              <table className="data-table report-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Name</th>
                    <th>Received</th>
                    <th>Category</th>
                    <th>Qty</th>
                    <th>Supplier</th>
                  </tr>
                </thead>
                <tbody>
                  {report.productsReceivedInRange.map((p) => (
                    <tr key={p.productCode}>
                      <td>{p.productCode}</td>
                      <td>{p.productName}</td>
                      <td>{p.dateReceived?.slice?.(0, 10) || p.dateReceived}</td>
                      <td>{p.category}</td>
                      <td>{p.quantityInStock}</td>
                      <td>{p.supplierName}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          <section className="report-section">
            <h3>Current inventory snapshot</h3>
            <table className="data-table report-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Value</th>
                </tr>
              </thead>
              <tbody>
                {report.products.map((p) => (
                  <tr key={p.productCode}>
                    <td>{p.productCode}</td>
                    <td>{p.productName}</td>
                    <td>{p.category}</td>
                    <td>{p.quantityInStock}</td>
                    <td>{formatMoney(p.quantityInStock * p.unitPrice)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section className="report-section">
            <h3>Warehouses</h3>
            <table className="data-table report-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Name</th>
                  <th>Location</th>
                </tr>
              </thead>
              <tbody>
                {report.warehouses.map((w) => (
                  <tr key={w.warehouseCode}>
                    <td>{w.warehouseCode}</td>
                    <td>{w.warehouseName}</td>
                    <td>{w.warehouseLocation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <footer className="report-footer">
            <p>
              End of report ({formatPeriod(report)}) — Stock Management System
            </p>
          </footer>
        </article>
      )}

      {!loading && !report && !error && (
        <p className="report-placeholder no-print">
          Select a start date and end date, then click Generate report.
        </p>
      )}
    </div>
  );
}
