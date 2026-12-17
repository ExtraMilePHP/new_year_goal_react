import { FREQUENCIES } from '../../data/newYear';
import { DURATIONS, TIMES, WEEKDAYS, chosenDays, describeReminder, toDateInput } from '../../utils/reminder';

function Chip({ active, onClick, children }) {
  return (
    <button type="button" className={`ny-chip${active ? ' active' : ''}`} aria-pressed={active} onClick={onClick}>
      {children}
    </button>
  );
}

export default function ReminderPicker({ value, onChange }) {
  const { frequency, date, time, months } = value;
  const set = (patch) => onChange({ ...value, ...patch });
  const summary = describeReminder(value);
  const days = frequency === 'weekly' && date ? chosenDays(value) : [];

  // At least one day stays selected.
  const toggleDay = (code) => {
    const next = days.includes(code) ? days.filter((d) => d !== code) : [...days, code];
    if (next.length) set({ days: next });
  };

  return (
    <fieldset className="ny-reminder">
      <legend>Remind Me</legend>

      <div className="ny-chips">
        {[{ value: '', label: 'No reminder' }, ...FREQUENCIES].map((f) => (
          <Chip key={f.value} active={frequency === f.value} onClick={() => set({ frequency: f.value })}>
            {f.label}
          </Chip>
        ))}
      </div>

      {frequency ? (
        <>
          {frequency === 'weekly' ? (
            <>
              <span className="ny-reminder-label">On these days</span>
              <div className="ny-chips ny-days">
                {WEEKDAYS.map((w) => (
                  <Chip key={w.code} active={days.includes(w.code)} onClick={() => toggleDay(w.code)}>
                    {w.short}
                  </Chip>
                ))}
              </div>
            </>
          ) : null}

          <div className="ny-reminder-cols">
          <div className="ny-reminder-col">
          <div className="ny-goal-reminder">
            <div>
              <label htmlFor="reminder-date">Starting</label>
              <input id="reminder-date" type="date" min={toDateInput()} value={date}
                onChange={(e) => set({ date: e.target.value })} required />
            </div>
            <div>
              <label htmlFor="reminder-time">Time</label>
              <input id="reminder-time" type="time" value={time}
                onChange={(e) => set({ time: e.target.value })} required />
            </div>
          </div>
          <div className="ny-chips">
            {TIMES.map((t) => (
              <Chip key={t.value} active={time === t.value} onClick={() => set({ time: t.value })}>
                {t.label}
              </Chip>
            ))}
          </div>

          </div>
          <div className="ny-reminder-col">
          <span className="ny-reminder-label">For how long</span>
          <div className="ny-chips">
            {DURATIONS.map((n) => (
              <Chip key={n} active={months === n} onClick={() => set({ months: n })}>
                {n === 12 ? '1 year' : `${n} month${n > 1 ? 's' : ''}`}
              </Chip>
            ))}
          </div>

          {summary ? (
            <p className="ny-reminder-summary" aria-live="polite">
              <strong>{summary.repeat}</strong>
              <br />
              {summary.first} to {summary.last} &middot; {summary.count} reminder{summary.count > 1 ? 's' : ''}
            </p>
          ) : null}
          </div>
          </div>
        </>
      ) : null}
    </fieldset>
  );
}
