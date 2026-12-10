import { useEffect, useState } from 'react';
import DashboardHeader from '../components/DashboardHeader.jsx';
import api, { getErrorMessage } from '../services/api.js';

export default function CustomerDashboard() {
  const [query, setQuery] = useState('');
  const [search, setSearch] = useState('');
  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function searchMedicines(searchTerm = '') {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/medicines', { params: { q: searchTerm } });
      setMedicines(data.medicines);
      setSearch(searchTerm);
    } catch (requestError) {
      setError(getErrorMessage(requestError, 'Could not search medicines.'));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    searchMedicines();
  }, []);

  function submitSearch(event) {
    event.preventDefault();
    searchMedicines(query.trim());
  }

  return (
    <div className="app-shell">
      <DashboardHeader title="Customer Dashboard" />
      <main className="container dashboard-main">
        <section className="dashboard-intro customer-intro">
          <div>
            <p className="eyebrow">Customer medicine finder</p>
            <h1>Find medicine near you</h1>
            <p>Search local pharmacy listings and compare prices, stock, and contact details.</p>
          </div>
          <div className="summary-card">
            <strong>{medicines.length}</strong>
            <span>matching listings</span>
          </div>
        </section>

        <section className="panel search-panel">
          <form className="search-form" onSubmit={submitSearch}>
            <label htmlFor="medicine-search">Search by medicine, brand, or category</label>
            <div className="search-controls">
              <input
                id="medicine-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="For example, Paracetamol"
                maxLength="100"
              />
              <button className="button button-primary" disabled={loading}>Search</button>
              {search && <button className="button button-secondary" type="button" onClick={() => { setQuery(''); searchMedicines(''); }}>Clear</button>}
            </div>
          </form>
        </section>

        {error && <div className="notice notice-error" role="alert">{error}</div>}
        <section className="results-section">
          <div className="results-heading">
            <div>
              <h2>{search ? `Results for “${search}”` : 'Available pharmacy listings'}</h2>
              <p>Sorted by price, lowest first.</p>
            </div>
            <button className="button button-secondary" onClick={() => searchMedicines(search)} disabled={loading}>Refresh</button>
          </div>
          {loading ? <div className="panel empty-message">Searching pharmacies…</div> : medicines.length ? (
            <div className="customer-results">
              {medicines.map((medicine) => (
                <article className="customer-listing" key={medicine._id}>
                  <div className="medicine-summary">
                    <div className="medicine-mark" aria-hidden="true">M</div>
                    <div>
                      <h3>{medicine.medicineName}</h3>
                      <p>{medicine.brand} <span>·</span> {medicine.category}</p>
                    </div>
                  </div>
                  <div className="customer-price">
                    <span>Price</span>
                    <strong>{Number(medicine.price).toFixed(2)}</strong>
                  </div>
                  <div className="customer-stock">
                    <span>Availability</span>
                    <strong className={medicine.stockQuantity > 0 ? 'in-stock' : 'out-stock'}>
                      {medicine.stockQuantity > 0 ? `${medicine.stockQuantity} in stock` : 'Out of stock'}
                    </strong>
                  </div>
                  <div className="pharmacy-contact">
                    <h4>{medicine.pharmacy.pharmacyName}</h4>
                    <p>{medicine.pharmacy.address}</p>
                    <a href={`tel:${medicine.pharmacy.phone}`}>{medicine.pharmacy.phone}</a>
                    <a href={`mailto:${medicine.pharmacy.email}`}>{medicine.pharmacy.email}</a>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="panel empty-state">
              <div className="empty-mark" aria-hidden="true">M</div>
              <h3>{search ? 'No matching medicines found' : 'No pharmacy listings yet'}</h3>
              <p>{search ? 'Try another medicine name, brand, or category.' : 'Check back when local pharmacies add their listings.'}</p>
            </div>
          )}
        </section>
      </main>
      <footer className="site-footer"><div className="container footer-content"><span className="brand">Medi<span>Find</span></span><p>Compare local listings and contact pharmacies directly.</p></div></footer>
    </div>
  );
}
