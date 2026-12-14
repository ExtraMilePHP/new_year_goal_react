import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Swal from '../../utils/swal';
import useBlockInspect from '../../hooks/useBlockInspect';
import { apiPost } from '../../utils/apiClient';
import { isDemoUser, ucfirst, ucwords } from '../../utils/user';
import { updatePostReportPoints } from '../../functions/newYearReport';
import { NY, OTHERS_ECARD, findCategory } from '../../data/newYear';
import EmPopup from './EmPopup';
import '../../components/ui/ui.css';
import './CommunityPage.css';

const THUMB_URL = `url(${NY}/img/like-on.png)`;
const THUMB_STYLE = { WebkitMaskImage: THUMB_URL, maskImage: THUMB_URL };

function PostCard({ post, onLike, onDelete }) {
  const category = findCategory(post.ecard) || findCategory(OTHERS_ECARD);
  const title = post.ecard === OTHERS_ECARD ? ucfirst(post.goal) : category.title;
  const name = ucwords(post.name);

  return (
    <article className="ny-post">
      <div className="ny-post-art" style={{ '--card': category.color }}>
        {post.mine ? (
          <button type="button" className="ny-post-delete" aria-label="Delete" onClick={() => onDelete(post)}>
            &times;
          </button>
        ) : null}
        <span className="ny-post-icon" aria-hidden="true">{category.icon}</span>
      </div>
      <div className="ny-post-body">
        <h3>{title}</h3>
        <p>{ucfirst(post.message)}</p>
        <div className="ny-post-footer">
          <button type="button" className={`ny-post-like${post.liked ? ' liked' : ''}`}
            aria-label="Like" aria-pressed={post.liked} onClick={() => onLike(post)}>
            <span className="ny-post-thumb" style={THUMB_STYLE} aria-hidden="true" /> {post.likes}
          </button>
          <div className="ny-post-author">
            <span className="ny-post-avatar" aria-hidden="true">{name.charAt(0)}</span>
            {name}
          </div>
        </div>
      </div>
    </article>
  );
}

function Pagination({ q, total, limit }) {
  const pageCount = Math.ceil(total / limit);
  if (pageCount <= 1) return null;

  const arrow = (target, label, symbol) =>
    target >= 0 && target < pageCount ? (
      <Link to={`/community?q=${target}`} className="ny-page ny-page-arrow" aria-label={label}>{symbol}</Link>
    ) : (
      <span className="ny-page ny-page-arrow disabled" aria-hidden="true">{symbol}</span>
    );

  return (
    <nav className="ny-pages">
      {arrow(q - 1, 'Previous page', '\u2039')}
      {Array.from({ length: pageCount }, (_, i) => (
        <Link key={i} to={`/community?q=${i}`} className={`ny-page${q === i ? ' active' : ''}`}>{i + 1}</Link>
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

  const [feed, setFeed] = useState({ loaded: false, posts: [], total: 0, limit: 8 });
  const [popup, setPopup] = useState({ open: false, kind: 'like' });
  const requestRef = useRef(0);
  const likingRef = useRef(new Set());

  const load = useCallback(async () => {
    if (!user?.userId) return;
    const request = ++requestRef.current;
    try {
      const res = await apiPost('/game/posts', { userId: user.userId, page: q });
      if (request !== requestRef.current) return;
      setFeed({ loaded: true, posts: res.posts, total: res.total, limit: res.limit });
    } catch (err) {
      console.error('load posts failed', err);
      if (request === requestRef.current) setFeed((f) => ({ ...f, loaded: true }));
    }
  }, [user?.userId, q]);

  useEffect(() => {
    load();
  }, [load]);

  // A delete returns to the first page.
  const reloadFirstPage = () => (q === 0 ? load() : navigate('/community'));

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

      <div className="ny-posts">
        {feed.posts.map((post) => (
          <PostCard key={post.id} post={post} onLike={onLike} onDelete={onDelete} />
        ))}
      </div>

      {feed.loaded && feed.posts.length === 0 ? <p className="ng-subtitle">No Post. Be the first one.</p> : null}

      <Pagination q={q} total={feed.total} limit={feed.limit} />

      <Link to="/category" className="ng-btn">Set a New Goal</Link>
    </div>
  );
}
