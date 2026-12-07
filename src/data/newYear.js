export const NY = '/newyear';

/** Goal areas. `value` and the stored badge name are what the backend expects. */
export const CATEGORIES = [
  { value: 'frdm1.png', title: 'Fitness Goals', icon: '🏋️', color: '#f6a3b4', blurb: 'Build a healthier, stronger and more active you.' },
  { value: 'frdm2.png', title: 'Investment Goals', icon: '💰', color: '#a5e29b', blurb: 'Grow your savings and secure your future.' },
  { value: 'frdm3.png', title: 'Follow my Passion', icon: '📷', color: '#c3a6f0', blurb: 'Make time for what you truly love.' },
  { value: 'frdm4.png', title: 'Call it Quits', icon: '⛓️‍💥', color: '#a6defa', blurb: 'Leave behind the habits that hold you back.' },
  { value: 'frdm5.png', title: 'Keep Learning', icon: '📖', color: '#fbe08a', blurb: 'Pick up new skills and stay curious.' },
  { value: 'frdm6.png', title: 'Others', icon: '🪧', color: '#8fe0d8', blurb: 'Set a goal that is all your own.' },
];

export const findCategory = (value) => CATEGORIES.find((c) => c.value === value);

export const OTHERS_ECARD = 'frdm6.png';

export const FREQUENCIES = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];
export const REPORT_ROUND = 'New Year Goals';
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

export function plansUrl() {
  const base = (process.env.REACT_APP_BASE_URL || 'https://extramileplay.com').replace(/\/+$/, '');
  return `${base}/plans`;
}

export function extraMileHome() {
  return process.env.REACT_APP_BASE_URL || 'https://extramileplay.com';
}
