import { useEffect, useState } from 'react';
import { api } from '../api/client';
import Alert from '../components/Alert';
import Modal from '../components/Modal';

const emptyForm = {
  transactionDate: new Date().toISOString().slice(0, 16),
  quantityMoved: 1,
  transactionType: 'IN',
};

function formatDateTime(value) {
  if (!value) return '—';
  const d = new Date(value);
  return d.toLocaleString();
}

export default function StockTransactions() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    setLoading(true);
    api.stockTransactions
      .list()
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item.transactionId);
    const dt = item.transactionDate
      ? new Date(item.transactionDate).toISOString().slice(0, 16)
      : emptyForm.transactionDate;
    setForm({
      transactionDate: dt,
      quantityMoved: item.quantityMoved,
      transactionType: item.transactionType,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    const payload = {
      ...form,
      transactionDate: new Date(form.transactionDate).toISOString().slice(0, 19).replace('T', ' '),
    };
    try {
      if (editing) {
        await api.stockTransactions.update(editing, payload);
      } else {
        await api.stockTransactions.create(payload);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this transaction?')) return;
    try {
      await api.stockTransactions.remove(id);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const typeBadge = (type) => {
    const cls =
      type === 'IN' ? 'badge-in' : type === 'OUT' ? 'badge-out' : 'badge-transfer';
    return <span className={`badge ${cls}`}>{type}</span>;
  };

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Stock transactions</h1>
          <p className="page-subtitle">Track stock movements (IN, OUT, TRANSFER)</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          + New transaction
        </button>
      </header>
      <Alert message={error} onClose={() => setError('')} />
      {loading ? (
        <div className="loading-inline">
          <div className="spinner" />
        </div>
      ) : (
        <div className="table-wrap card">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Date</th>
                <th>Quantity</th>
                <th>Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="empty-cell">
                    No transactions yet
                  </td>
                </tr>
              ) : (
                items.map((t) => (
                  <tr key={t.transactionId}>
                    <td data-label="ID">#{t.transactionId}</td>
                    <td data-label="Date">{formatDateTime(t.transactionDate)}</td>
                    <td data-label="Quantity">{t.quantityMoved}</td>
                    <td data-label="Type">{typeBadge(t.transactionType)}</td>
                    <td data-label="Actions" className="actions-cell">
                      <button type="button" className="btn btn-sm btn-ghost" onClick={() => openEdit(t)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(t.transactionId)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
      {modalOpen && (
        <Modal
          title={editing ? 'Edit transaction' : 'New transaction'}
          onClose={() => setModalOpen(false)}
        >
          <form onSubmit={handleSubmit} className="form-grid">
            <label className="full-width">
              Transaction date & time
              <input
                type="datetime-local"
                value={form.transactionDate}
                onChange={(e) => setForm({ ...form, transactionDate: e.target.value })}
                required
              />
            </label>
            <label>
              Quantity moved
              <input
                type="number"
                min="1"
                value={form.quantityMoved}
                onChange={(e) => setForm({ ...form, quantityMoved: e.target.value })}
                required
              />
            </label>
            <label>
              Transaction type
              <select
                value={form.transactionType}
                onChange={(e) => setForm({ ...form, transactionType: e.target.value })}
                required
              >
                <option value="IN">IN — Stock in</option>
                <option value="OUT">OUT — Stock out</option>
                <option value="TRANSFER">TRANSFER</option>
              </select>
            </label>
            <div className="form-actions full-width">
              <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
