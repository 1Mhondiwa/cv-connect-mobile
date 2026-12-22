import { API_BASE_URL } from './api';

const LOCALE = 'en-GB';

const show = (value, options) => {
  // A day without a time belongs to no time zone, so it is read as local
  const date = new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00` : value);
  return value && !Number.isNaN(date.getTime()) ? new Intl.DateTimeFormat(LOCALE, options).format(date) : '–';
};

export const formatDate = (value) => show(value, { day: 'numeric', month: 'short', year: 'numeric' });
export const formatDay = (value) => show(value, { day: 'numeric', month: 'short' });
export const formatDateTime = (value) =>
  show(value, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export const formatRate = (amount, type) => {
  if (amount === null || amount === undefined || amount === '') return null;
  const money = `R${new Intl.NumberFormat('en-ZA', { maximumFractionDigits: 2 }).format(Number(amount)).replace(/\u00a0/g, ' ')}`;
  return type === 'fixed' ? `${money} fixed` : `${money} / ${{ daily: 'day', weekly: 'week', monthly: 'month' }[type] || 'hour'}`;
};

// "no_hire" and "in-progress" become "No hire" and "In progress"
export const humanize = (value) => {
  const text = String(value ?? '').replace(/[_-]+/g, ' ').trim();
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

export const plural = (count, word) => `${count} ${word}${Number(count) === 1 ? '' : 's'}`;

export const fullName = (person) => [person?.first_name, person?.last_name].filter(Boolean).join(' ');

// Uploaded files come as paths on the API
export const fileUrl = (path) => (path && !path.startsWith('http') ? `${API_BASE_URL}${path}` : path);

export const errorMessage = (error, fallback = 'Something went wrong. Please try again.') =>
  error?.response?.data?.errors?.[0]?.msg || error?.response?.data?.message || fallback;

export const splitList = (text) => text.split(',').map((item) => item.trim()).filter(Boolean);
