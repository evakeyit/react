import { useEffect, useState } from 'react';
import { api } from '../api/client';
import Alert from '../components/Alert';
import Modal from '../components/Modal';

const emptyForm = {
  productCode: '',
  productName: '',
  category: '',
  quantityInStock: 0,
  unitPrice: '',
  supplierName: '',
  dateReceived: new Date().toISOString().slice(0, 10),
};

export default function Products() {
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
    api.products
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
    setEditing(item.productCode);
    setForm({
      productCode: item.productCode,
      productName: item.productName,
      category: item.category,
      quantityInStock: item.quantityInStock,
      unitPrice: item.unitPrice,
      supplierName: item.supplierName,
      dateReceived: item.dateReceived?.slice?.(0, 10) || item.dateReceived,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      if (editing) {
        await api.products.update(editing, form);
      } else {
        await api.products.create(form);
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
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.products.remove(code);
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  const filtered = items.filter(
    (p) =>
      p.productName?.toLowerCase().includes(search.toLowerCase()) ||
      p.productCode?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1>Products</h1>
          <p className="page-subtitle">Manage inventory items</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          + Add product
        </button>
      </header>
      <Alert message={error} onClose={() => setError('')} />
      <div className="toolbar">
        <input
          type="search"
          placeholder="Search products..."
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
                <th>Category</th>
                <th>Stock</th>
                <th>Unit price</th>
                <th>Supplier</th>
                <th>Received</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="empty-cell">
                    No products found
                  </td>
                </tr>
              ) : (
                filtered.map((p) => (
                  <tr key={p.productCode} className={p.quantityInStock < 10 ? 'row-warning' : ''}>
                    <td data-label="Code">{p.productCode}</td>
                    <td data-label="Name">{p.productName}</td>
                    <td data-label="Category">{p.category}</td>
                    <td data-label="Stock">{p.quantityInStock}</td>
                    <td data-label="Price">${Number(p.unitPrice).toFixed(2)}</td>
                    <td data-label="Supplier">{p.supplierName}</td>
                    <td data-label="Received">
                      {p.dateReceived?.slice?.(0, 10) || p.dateReceived}
                    </td>
                    <td data-label="Actions" className="actions-cell">
                      <button type="button" className="btn btn-sm btn-ghost" onClick={() => openEdit(p)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => handleDelete(p.productCode)}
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
        <Modal title={editing ? 'Edit product' : 'Add product'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit} className="form-grid">
            <label>
              Product code
              <input
                value={form.productCode}
                onChange={(e) => setForm({ ...form, productCode: e.target.value })}
                required
                disabled={!!editing}
              />
            </label>
            <label>
              Product name
              <input
                value={form.productName}
                onChange={(e) => setForm({ ...form, productName: e.target.value })}
                required
              />
            </label>
            <label>
              Category
              <input
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                required
              />
            </label>
            <label>
              Quantity in stock
              <input
                type="number"
                min="0"
                value={form.quantityInStock}
                onChange={(e) => setForm({ ...form, quantityInStock: e.target.value })}
                required
              />
            </label>
            <label>
              Unit price
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.unitPrice}
                onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                required
              />
            </label>
            <label>
              Supplier name
              <input
                value={form.supplierName}
                onChange={(e) => setForm({ ...form, supplierName: e.target.value })}
                required
              />
            </label>
            <label className="full-width">
              Date received
              <input
                type="date"
                value={form.dateReceived}
                onChange={(e) => setForm({ ...form, dateReceived: e.target.value })}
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
