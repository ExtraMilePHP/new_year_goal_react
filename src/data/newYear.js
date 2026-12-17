export const NY = '/newyear';

/** Goal areas. `value` and the stored badge name are what the backend expects. */
export const CATEGORIES = [
  { value: 'frdm1.png', postBg: 'fitness_goal_post_bg.png', title: 'Fitness Goals', color: '#f6a3b4', blurb: 'Build a healthier, stronger and more active you.' },
  { value: 'frdm2.png', postBg: 'investment_goal_post_bg.png', title: 'Investment Goals', color: '#a5e29b', blurb: 'Grow your savings and secure your future.' },
  { value: 'frdm3.png', postBg: 'follow_my_passion_post_bg.png', title: 'Follow my Passion', color: '#c3a6f0', blurb: 'Make time for what you truly love.' },
  { value: 'frdm4.png', postBg: 'call_quit_post_bg.png', title: 'Call it Quits', color: '#a6defa', blurb: 'Leave behind the habits that hold you back.' },
  { value: 'frdm5.png', postBg: 'keep_learning_post_bg.png', title: 'Keep Learning', color: '#fbe08a', blurb: 'Pick up new skills and stay curious.' },
  { value: 'frdm6.png', postBg: 'other_post_bg.png', title: 'Others', color: '#8fe0d8', blurb: 'Set a goal that is all your own.' },
];

/** Same artwork as the goal email (public/img, copied to backend/public/img). */
export const badgeImage = (value) => `${process.env.PUBLIC_URL || ''}/img/${value}`;

export const postBackground = (category) => `${process.env.PUBLIC_URL || ''}/img/${category.postBg}`;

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
