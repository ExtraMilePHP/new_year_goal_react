import { useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Swal from '../../utils/swal';
import useBlockInspect from '../../hooks/useBlockInspect';
import { apiPost } from '../../utils/apiClient';
import { isDemoUser } from '../../utils/user';
import { createPostReport } from '../../functions/newYearReport';
import { EMAIL_RE, FREQUENCIES, OTHERS_ECARD, findCategory, plansUrl } from '../../data/newYear';
import '../../components/ui/ui.css';
import './GoalPage.css';

const stripLeadingSpaces = (value) => value.replace(/^\s+/, '');

/** Local date as YYYY-MM-DD, the format of <input type="date">. */
const toDateInput = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export default function GoalPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const user = useSelector((s) => s.auth.user);
  const demo = isDemoUser(user);
  useBlockInspect();

  const category = findCategory(searchParams.get('category'));

  const [form, setForm] = useState(() => ({
    name: user?.firstName || user?.name || '',
    goal: '',
    email: '',
    message: '',
  }));
  const [reminder, setReminder] = useState(() => ({ frequency: '', date: toDateInput(), time: '09:00' }));
  const [submitting, setSubmitting] = useState(false);
  const emailRef = useRef(null);

  if (!category) return <Navigate to="/category" replace />;
  const isOthers = category.value === OTHERS_ECARD;

  const setField = (field, transform = (v) => v) => (e) => {
    const value = transform(stripLeadingSpaces(e.target.value));
    setForm((f) => ({ ...f, [field]: value }));
  };

  const setReminderField = (field) => (e) => {
    const { value } = e.target;
    setReminder((r) => ({ ...r, [field]: value }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    const formEl = e.currentTarget;

    const values = {
      name: form.name.trim(),
      ecard: category.value,
      goal: isOthers ? form.goal.trim() : '',
      email: form.email.trim(),
      message: form.message.trim(),
    };
    setForm((f) => ({ ...f, name: values.name, email: values.email, message: values.message, goal: values.goal }));

    if (!formEl.checkValidity()) {
      formEl.reportValidity();
      return;
    }
    if (!EMAIL_RE.test(values.email)) {
      const input = emailRef.current;
      input.setCustomValidity('Please enter a valid email address (e.g. example@gmail.com).');
      formEl.reportValidity();
      input.setCustomValidity('');
      return;
    }

    setSubmitting(true);
    try {
      const created = await apiPost('/game/post', {
        ...values,
        userId: user.userId,
        userName: `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name,
        role: user.role || user.source || '',
        reminder: reminder.frequency
          ? { ...reminder, timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone }
          : null,
      });

      if (demo) {
        await Swal.fire({ title: 'Subscribe to any PLAN to play with your peers.', icon: 'success' });
        window.location.href = plansUrl();
        return;
      }

      try {
        const reportId = await createPostReport(user);
        if (reportId) {
          await apiPost('/game/saveReportId', { userId: user.userId, postId: created.id, reportId });
        }
      } catch (err) {
        console.error('report failed', err);
      }

      if (reminder.frequency) {
        await Swal.fire(
          created.reminderSent
            ? {
                title: 'Goal saved!',
                text: `A calendar invite is on its way to ${values.email}. Accept it to get your reminders.`,
                icon: 'success',
              }
            : {
                title: 'Goal saved',
                text: created.reminderLimited
                  ? 'The daily limit for reminder invites has been reached. Please try again tomorrow.'
                  : 'We could not send your reminder invite.',
                icon: 'warning',
              }
        );
      }

      navigate('/community');
    } catch (err) {
      console.error('post failed', err);
      setSubmitting(false);
      Swal.fire({ title: 'Something went wrong', text: err.message, icon: 'error' });
    }
  };

  return (
    <div className="ng-page">
      <div className="ny-goal-card">
        <aside className="ny-goal-side" style={{ '--card': category.color }}>
          <span className="ny-goal-icon" aria-hidden="true">{category.icon}</span>
          <h2>{category.title}</h2>
          <p>{category.blurb}</p>
          <Link to="/category">Change category</Link>
        </aside>

        <form className="ny-goal-form" onSubmit={onSubmit}>
          <h1>Set Your Goal</h1>
          <p>Be clear and specific about what you want to achieve.</p>

          <label htmlFor="name">Your Name</label>
          <input id="name" name="name" placeholder="Enter Name" maxLength={30} value={form.name}
            onChange={setField('name')} required />

          {isOthers ? (
            <>
              <label htmlFor="goalid">Goal</label>
              <input id="goalid" name="goal" maxLength={30} value={form.goal}
                onChange={setField('goal', (v) => v.replace(/[0-9]/g, ''))} required />
            </>
          ) : null}

          <label htmlFor="email">Your Email</label>
          <input id="email" name="email" type="email" placeholder="Your Email id" ref={emailRef}
            value={form.email} onChange={setField('email')} required />

          <label htmlFor="message">Your Message</label>
          <textarea id="message" name="message" rows={4} maxLength={200} placeholder="I want to..."
            value={form.message} onChange={setField('message')} required />
          <div className="ny-goal-count">{form.message.length} / 200</div>

          <label htmlFor="frequency">Remind Me</label>
          <select id="frequency" value={reminder.frequency} onChange={setReminderField('frequency')}>
            <option value="">No reminder</option>
            {FREQUENCIES.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>

          {reminder.frequency ? (
            <div className="ny-goal-reminder">
              <div>
                <label htmlFor="reminder-date">Starting</label>
                <input id="reminder-date" type="date" min={toDateInput()} value={reminder.date}
                  onChange={setReminderField('date')} required />
              </div>
              <div>
                <label htmlFor="reminder-time">Time</label>
                <input id="reminder-time" type="time" value={reminder.time}
                  onChange={setReminderField('time')} required />
              </div>
            </div>
          ) : null}

          <button type="submit" className="ng-btn" disabled={submitting}>
            {submitting ? 'Submitting...' : 'Continue'} <span aria-hidden="true">&rarr;</span>
          </button>
        </form>
      </div>
    </div>
  );
}
