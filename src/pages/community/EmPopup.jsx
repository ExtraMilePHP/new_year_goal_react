import '../../components/ui/ui.css';
import './EmPopup.css';

const COPY = {
  like: { title: 'Thank you for liking!', text: 'Your cheer has been shared with the team.' },
  ohno: { title: 'Already liked', text: "You've already liked this one." },
};

/** Shown after a like (kind "like") or when the post was liked before (kind "ohno"). */
export default function EmPopup({ popup, onClose }) {
  const { open, kind } = popup;
  const ohno = kind === 'ohno';
  const copy = ohno ? COPY.ohno : COPY.like;

  return (
    <div
      className={`emp-overlay${open ? ' is-open' : ''}`}
      onClick={onClose}
      aria-hidden={!open}
    >
      <div
        className={`emp-card ${ohno ? 'is-ohno' : 'is-like'}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="emp-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="emp-icon" aria-hidden="true">
          {ohno ? (
            <svg className="emp-badge" viewBox="0 0 120 120">
              <circle cx="60" cy="60" r="46" className="emp-badge-ring" />
              <path className="emp-check" d="M40 62 L54 76 L82 46" />
            </svg>
          ) : (
            <>
              <svg className="emp-heart" viewBox="0 0 24 24">
                <path d="M12 21s-7.5-4.6-9.6-9C1 8.7 2.7 5.5 6 5.5c2 0 3.3 1.1 4 2.3.7-1.2 2-2.3 4-2.3 3.3 0 5 3.2 3.6 6.5-2.1 4.4-9.6 9-9.6 9z" />
              </svg>
              {[0, 60, 120, 180, 240, 300].map((deg, i) => (
                <span
                  key={deg}
                  className="emp-spark"
                  style={{ '--a': `${deg}deg`, '--c': ['#ffc107', '#2f80ed', '#ff7a8a', '#2e9e6a', '#ffb000', '#8fe0d8'][i] }}
                />
              ))}
            </>
          )}
        </div>
        <h2 id="emp-title" className="emp-title">{copy.title}</h2>
        <p className="emp-text">{copy.text}</p>
        <button type="button" className="ng-btn emp-button" onClick={onClose}>
          OK
        </button>
      </div>
    </div>
  );
}
