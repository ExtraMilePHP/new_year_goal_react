import { Link } from 'react-router-dom';
import useBlockInspect from '../../hooks/useBlockInspect';
import { CATEGORIES } from '../../data/newYear';
import '../../components/ui/ui.css';
import './CategoryPage.css';

export default function CategoryPage() {
  useBlockInspect();

  return (
    <div className="ng-page">
      <h1 className="ng-title ny-cat-title">Where Do You Want to Focus This Year?</h1>
      <p className="ng-subtitle">Pick a goal area to start your journey.</p>

      <div className="ny-cat-grid">
        {CATEGORIES.map((c) => (
          <Link key={c.value} to={`/goal?category=${c.value}`} className="ny-cat-card" style={{ '--card': c.color }}>
            <span className="ny-cat-icon" aria-hidden="true">{c.icon}</span>
            <span className="ny-cat-name">{c.title}</span>
            <span className="ny-cat-arrow" aria-hidden="true">&rarr;</span>
          </Link>
        ))}
      </div>

      <Link to="/community" className="ny-cat-community">View Goal Community</Link>
    </div>
  );
}
