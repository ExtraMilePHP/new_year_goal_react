import { Link } from 'react-router-dom';
import useBlockInspect from '../../hooks/useBlockInspect';
import { CATEGORIES, badgeImage } from '../../data/newYear';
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
          <Link key={c.value} to={`/goal?category=${c.value}`} className="ny-cat-card">
            <img src={badgeImage(c.value)} alt={c.title} width="287" height="254" />
          </Link>
        ))}
      </div>

      <Link to="/community" className="ny-cat-community">View Goal Community</Link>
    </div>
  );
}
