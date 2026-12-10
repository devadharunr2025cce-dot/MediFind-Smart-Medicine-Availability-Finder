import { Link } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext.jsx';

export default function DashboardHeader({ title }) {
  const { user, signOut } = useAuth();

  return (
    <header className="site-header">
      <div className="container header-content dashboard-header">
        <Link className="brand" to={`/${user.role}/dashboard`}>Medi<span>Find</span></Link>
        <div className="header-account">
          <span>{title}</span>
          <span className="account-name">{user.role === 'pharmacy' ? user.pharmacyName : user.name}</span>
          <button className="button button-secondary" onClick={signOut}>Sign out</button>
        </div>
      </div>
    </header>
  );
}
