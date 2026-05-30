import { useEffect, useState } from 'react';
import { api } from '../api/client';
import Alert from '../components/Alert';
import Modal from '../components/Modal';

const emptyForm = {
  warehouseCode: '',
  warehouseName: '',
  warehouseLocation: '',
};

export default function Warehouses() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [search, setSearch] = useState('');

  const load = () => {
    setLoading(true);
    api.warehouses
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
    setEditing(item.warehouseCode);
    setForm({
      warehouseCode: item.warehouseCode,
      warehouseName: item.warehouseName,
      warehouseLocation: item.warehouseLocation,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      if (editing) {
        await api.warehouses.update(editing, form);
      } else {
        await api.warehouses.create(form);
      }
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (code) => {
    if (!window.confirm('Delete this warehouse?')) return;
    try {
      await api.warehouses.remove(code);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered = items.filter(
    (w) =>
      w.warehouseName?.toLowerCase().includes(search.toLowerCase()) ||
      w.warehouseCode?.toLowerCase().includes(search.toLowerCase()) ||
      w.warehouseLocation?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Warehouses</h1>
          <p className="page-subtitle">Storage locations and facilities</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          + Add warehouse
        </button>
      </header>
      <Alert message={error} onClose={() => setError('')} />
      <div className="toolbar">
        <input
          type="search"
          placeholder="Search warehouses..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
      </div>
      {loading ? (
        <div className="loading-inline">
          <div className="spinner" />
        </div>
      ) : (
        <div className="table-wrap card">
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Name</th>
                <th>Location</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="empty-cell">
                    No warehouses found
                  </td>
                </tr>
              ) : (
                filtered.map((w) => (
                  <tr key={w.warehouseCode}>
                    <td data-label="Code">{w.warehouseCode}</td>
                    <td data-label="Name">{w.warehouseName}</td>
                    <td data-label="Location">{w.warehouseLocation}</td>
                    <td data-label="Actions" className="actions-cell">
                      <button type="button" className="btn btn-sm btn-ghost" onClick={() => openEdit(w)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(w.warehouseCode)}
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
          title={editing ? 'Edit warehouse' : 'Add warehouse'}
          onClose={() => setModalOpen(false)}
        >
          <form onSubmit={handleSubmit} className="form-grid">
            <label>
              Warehouse code
              <input
                value={form.warehouseCode}
                onChange={(e) => setForm({ ...form, warehouseCode: e.target.value })}
                required
                disabled={!!editing}
              />
            </label>
            <label>
              Warehouse name
              <input
                value={form.warehouseName}
                onChange={(e) => setForm({ ...form, warehouseName: e.target.value })}
                required
              />
            </label>
            <label className="full-width">
              Location
              <input
                value={form.warehouseLocation}
                onChange={(e) => setForm({ ...form, warehouseLocation: e.target.value })}
                required
              />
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
