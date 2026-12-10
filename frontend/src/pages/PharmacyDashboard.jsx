import { useEffect, useState } from 'react';
import DashboardHeader from '../components/DashboardHeader.jsx';
import api, { getErrorMessage } from '../services/api.js';

const emptyForm = {
  medicineName: '',
  brand: '',
  category: '',
  description: '',
  price: '',
  stockQuantity: ''
};

export default function PharmacyDashboard() {
  const [medicines, setMedicines] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function loadMedicines() {
    try {
      const { data } = await api.get('/pharmacy/listings');
      setMedicines(data.medicines);
      setError('');
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not load your listings.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMedicines();
  }, []);

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  function startEditing(medicine) {
    setEditingId(medicine._id);
    setForm({
      medicineName: medicine.medicineName,
      brand: medicine.brand,
      category: medicine.category,
      description: medicine.description || '',
      price: String(medicine.price),
      stockQuantity: String(medicine.stockQuantity)
    });
    setMessage('');
  }

  function cancelEditing() {
    setEditingId('');
    setForm(emptyForm);
  }

  async function saveMedicine(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        stockQuantity: Number(form.stockQuantity)
      };
      if (editingId) {
        await api.put(`/pharmacy/listings/${editingId}`, payload);
      } else {
        await api.post('/pharmacy/listings', payload);
      }
      cancelEditing();
      setMessage(editingId ? 'Listing updated.' : 'Medicine added to your listings.');
      await loadMedicines();
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not save this listing.'));
    } finally {
      setSaving(false);
    }
  }

  async function deleteMedicine(medicine) {
    if (!window.confirm(`Delete ${medicine.medicineName} from your listings?`)) return;
    setError('');
    setMessage('');
    try {
      await api.delete(`/pharmacy/listings/${medicine._id}`);
      setMedicines((current) => current.filter((item) => item._id !== medicine._id));
      if (editingId === medicine._id) cancelEditing();
      setMessage('Listing deleted.');
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not delete this listing.'));
    }
  }

  return (
    <div className="app-shell">
      <DashboardHeader title="Pharmacy Dashboard" />
      <main className="container dashboard-main">
        <section className="dashboard-intro">
          <div>
            <p className="eyebrow">Pharmacy workspace</p>
            <h1>Manage your medicines</h1>
            <p>Add listings, update prices, and keep stock availability current for customers.</p>
          </div>
          <div className="summary-card">
            <strong>{medicines.length}</strong>
            <span>medicine listings</span>
          </div>
        </section>

        {error && <div className="notice notice-error" role="alert">{error}</div>}
        {message && <div className="notice notice-success" role="status">{message}</div>}

        <div className="pharmacy-grid">
          <section className="panel">
            <div className="panel-heading">
              <span className="step-number">{editingId ? '02' : '01'}</span>
              <div>
                <h2>{editingId ? 'Update listing' : 'Add a medicine'}</h2>
                <p>Prices use your local currency.</p>
              </div>
            </div>
            <form className="medicine-form" onSubmit={saveMedicine}>
              <label>
                Medicine name *
                <input name="medicineName" value={form.medicineName} onChange={updateField} required maxLength="100" />
              </label>
              <label>
                Brand *
                <input name="brand" value={form.brand} onChange={updateField} required maxLength="80" />
              </label>
              <label>
                Category *
                <input name="category" value={form.category} onChange={updateField} required maxLength="60" />
              </label>
              <div className="form-row">
                <label>
                  Price *
                  <input name="price" type="number" min="0" step="0.01" value={form.price} onChange={updateField} required />
                </label>
                <label>
                  Stock quantity *
                  <input name="stockQuantity" type="number" min="0" step="1" value={form.stockQuantity} onChange={updateField} required />
                </label>
              </div>
              <label>
                Description
                <textarea name="description" value={form.description} onChange={updateField} maxLength="500" rows="3" />
              </label>
              <div className="form-actions">
                <button className="button button-primary" disabled={saving}>
                  {saving ? 'Saving…' : editingId ? 'Save changes' : 'Add listing'}
                </button>
                {editingId && <button className="button button-secondary" type="button" onClick={cancelEditing}>Cancel</button>}
              </div>
            </form>
          </section>

          <section className="panel listings-panel">
            <div className="panel-heading list-heading">
              <span className="step-number">02</span>
              <div>
                <h2>Your listings</h2>
                <p>Customers see these prices and stock levels.</p>
              </div>
              <button className="button button-secondary" onClick={loadMedicines} disabled={loading}>Refresh</button>
            </div>
            {loading ? <p className="empty-message">Loading your listings…</p> : medicines.length ? (
              <div className="owner-list">
                {medicines.map((medicine) => (
                  <article className="owner-listing" key={medicine._id}>
                    <div className="listing-main">
                      <div>
                        <h3>{medicine.medicineName}</h3>
                        <p>{medicine.brand} <span>·</span> {medicine.category}</p>
                      </div>
                      <strong className="listing-price">{Number(medicine.price).toFixed(2)}</strong>
                    </div>
                    <p className={`stock-label ${medicine.stockQuantity > 0 ? 'in-stock' : 'out-stock'}`}>
                      {medicine.stockQuantity > 0 ? `${medicine.stockQuantity} in stock` : 'Out of stock'}
                    </p>
                    {medicine.description && <p className="medicine-description">{medicine.description}</p>}
                    <div className="listing-actions">
                      <button className="text-button" onClick={() => startEditing(medicine)}>Edit</button>
                      <button className="text-button danger-text" onClick={() => deleteMedicine(medicine)}>Delete</button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-mark" aria-hidden="true">M</div>
                <h3>No listings yet</h3>
                <p>Add your first medicine so customers can find it.</p>
              </div>
            )}
          </section>
        </div>
      </main>
      <footer className="site-footer"><div className="container footer-content"><span className="brand">Medi<span>Find</span></span><p>Keep your pharmacy listings accurate and up to date.</p></div></footer>
    </div>
  );
}
