import { Link } from 'react-router-dom';
import useBlockInspect from '../../hooks/useBlockInspect';
import '../../components/ui/ui.css';
import './WelcomePage.css';

export default function WelcomePage() {
  useBlockInspect();

  return (
    <div className="ny-welcome">
      <img src="/assets/logo.png" className="ny-welcome-logo" alt="New Year Goals - A New Year, A New Life" />
      <p className="ny-welcome-text">
        Set meaningful goals, build better habits and step into a happier, healthier you.
      </p>
      <Link to="/category" className="ng-btn">
        Begin My Goal Journey <span aria-hidden="true">&rarr;</span>
      </Link>
    </div>
  );
}
