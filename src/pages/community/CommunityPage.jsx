import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Swal from '../../utils/swal';
import useBlockInspect from '../../hooks/useBlockInspect';
import { apiPost } from '../../utils/apiClient';
import { isDemoUser, ucfirst, ucwords } from '../../utils/user';
import { updatePostReportPoints } from '../../functions/newYearReport';
import { CATEGORIES, OTHERS_ECARD, findCategory, postBackground } from '../../data/newYear';
import EmPopup from './EmPopup';
import '../../components/ui/ui.css';
import './CommunityPage.css';

function PostCard({ post, onLike, onDelete }) {
  const category = findCategory(post.ecard) || findCategory(OTHERS_ECARD);
  const name = ucwords(post.name);

  return (
    <article className={`ny-post${post.mine ? ' mine' : ''}`} style={{ backgroundImage: `url(${postBackground(category)})` }}>
      {post.mine ? (
        <button type="button" className="ny-post-delete" aria-label="Delete" onClick={() => onDelete(post)}>
          &times;
        </button>
      ) : null}
      <div className="ny-post-body">
        <h3>{post.ecard === OTHERS_ECARD ? ucfirst(post.goal) : category.title}</h3>
        <p title={post.message}>{ucfirst(post.message)}</p>
        <div className="ny-post-footer">
          <button type="button" className={`ny-post-like${post.liked ? ' liked' : ''}`}
            aria-label="Like" aria-pressed={post.liked} onClick={() => onLike(post)}>
            <span className="ny-post-heart" aria-hidden="true">{post.liked ? '\u2665' : '\u2661'}</span>
            <span>{post.likes}</span>
          </button>
          <div className="ny-post-author">
            <span className="ny-post-avatar" aria-hidden="true">{name.charAt(0)}</span>
            <span className="ny-post-name">{name}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

const pageUrl = (page, c, s) =>
  `/community?q=${page}${c ? `&c=${encodeURIComponent(c)}` : ''}${s ? `&s=${encodeURIComponent(s)}` : ''}`;

function Pagination({ q, c, s, total, limit }) {
  const pageCount = Math.ceil(total / limit);
  if (pageCount <= 1) return null;

  const arrow = (target, label, symbol) =>
    target >= 0 && target < pageCount ? (
      <Link to={pageUrl(target, c, s)} className="ny-page ny-page-arrow" aria-label={label}>{symbol}</Link>
    ) : (
      <span className="ny-page ny-page-arrow disabled" aria-hidden="true">{symbol}</span>
    );

  return (
    <nav className="ny-pages">
      {arrow(q - 1, 'Previous page', '\u2039')}
      {Array.from({ length: pageCount }, (_, i) => (
        <Link key={i} to={pageUrl(i, c, s)} className={`ny-page${q === i ? ' active' : ''}`}>{i + 1}</Link>
      ))}
      {arrow(q + 1, 'Next page', '\u203a')}
    </nav>
  );
}

export default function CommunityPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = useSelector((s) => s.auth.user);
  const demo = isDemoUser(user);
  useBlockInspect();

  const q = Math.max(0, parseInt(searchParams.get('q'), 10) || 0);
  const rawFilter = searchParams.get('c');
  const filter = findCategory(rawFilter) ? rawFilter : '';
  const search = (searchParams.get('s') || '').slice(0, 50);
  const [searchText, setSearchText] = useState(search);

  // Live search: wait for a short pause in typing, then update the URL (back to page 1).
  useEffect(() => {
    const value = searchText.trim();
    if (value === search) return undefined;
    const timer = setTimeout(() => navigate(pageUrl(0, filter, value), { replace: true }), 300);
    return () => clearTimeout(timer);
  }, [searchText, search, filter, navigate]);

  // Keep the box in step when the URL changes by other means (back button, links).
  useEffect(() => {
    setSearchText((t) => (t.trim() === search ? t : search));
  }, [search]);

  const [feed, setFeed] = useState({ loaded: false, posts: [], total: 0, limit: 4 });
  const [popup, setPopup] = useState({ open: false, kind: 'like' });
  const requestRef = useRef(0);
  const likingRef = useRef(new Set());

  const load = useCallback(async () => {
    if (!user?.userId) return;
    const request = ++requestRef.current;
    try {
      const res = await apiPost('/game/posts', { userId: user.userId, page: q, ecard: filter, search });
      if (request !== requestRef.current) return;
      setFeed({ loaded: true, posts: res.posts, total: res.total, limit: res.limit });
    } catch (err) {
      console.error('load posts failed', err);
      if (request === requestRef.current) setFeed((f) => ({ ...f, loaded: true }));
    }
  }, [user?.userId, q, filter, search]);

  useEffect(() => {
    load();
  }, [load]);

  // A delete returns to the first page.
  const reloadFirstPage = () => (q === 0 ? load() : navigate(pageUrl(0, filter, search)));

  const onLike = async (post) => {
    if (likingRef.current.has(post.id)) return;

    if (demo) {
      Swal.fire({ title: '', text: 'Subscribe to any plan to LIKE posts.', icon: 'error' });
      return;
    }
    if (post.liked) {
      setPopup({ open: true, kind: 'ohno' });
      return;
    }

    likingRef.current.add(post.id);
    try {
      const res = await apiPost('/game/like', { userId: user.userId, postId: post.id });
      if (res.status === 'liked') {
        setPopup({ open: true, kind: 'like' });
        if (res.likesId) {
          updatePostReportPoints(user, res.likesId, res.likes).catch((err) =>
            console.error('report update failed', err)
          );
        }
      } else {
        setPopup({ open: true, kind: 'ohno' });
      }
      load();
    } catch (err) {
      console.error('like failed', err);
      Swal.fire({ title: 'Something went wrong', text: err.message, icon: 'error' });
    } finally {
      likingRef.current.delete(post.id);
    }
  };

  const onDelete = async (post) => {
    try {
      await apiPost('/game/delete', { userId: user.userId, postId: post.id });
      reloadFirstPage();
    } catch (err) {
      console.error('delete failed', err);
      Swal.fire({ title: 'Something went wrong', text: err.message, icon: 'error' });
    }
  };

  return (
    <div className="ng-page ny-community">
      <EmPopup popup={popup} onClose={() => setPopup((p) => ({ ...p, open: false }))} />

      <h1 className="ng-title">Goal Community</h1>
      <p className="ng-subtitle">Get inspired by goals from across the community.</p>

      <div className="ny-search">
        <input type="search" value={searchText} maxLength={50} placeholder="Search by name"
          aria-label="Search posts by name" autoComplete="off"
          onChange={(e) => setSearchText(e.target.value)} />
        {searchText ? (
          <button type="button" className="ny-search-clear" aria-label="Clear search"
            onClick={() => setSearchText('')}>&times;</button>
        ) : null}
      </div>

      <div className="ny-filters" role="group" aria-label="Filter by category">
        {[{ value: '', title: 'All' }, ...CATEGORIES].map((cat) => (
          <Link key={cat.value} to={pageUrl(0, cat.value, search)}
            className={`ny-filter${filter === cat.value ? ' active' : ''}`}
            aria-current={filter === cat.value ? 'true' : undefined}>
            {cat.title}
          </Link>
        ))}
      </div>

      <div className="ny-posts">
        {feed.posts.map((post) => (
          <PostCard key={post.id} post={post} onLike={onLike} onDelete={onDelete} />
        ))}
      </div>

      {feed.loaded && feed.posts.length === 0 ? <p className="ng-subtitle">{filter || search ? 'No posts match your search.' : 'No Post. Be the first one.'}</p> : null}

      <Pagination q={q} c={filter} s={search} total={feed.total} limit={feed.limit} />

      <Link to="/category" className="ng-btn">Set a New Goal</Link>
    </div>
  );
}
