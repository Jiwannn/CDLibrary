import { PENALTY_PER_DAY, BORROW_DURATION_DAYS } from '../data/initialCDs';

export function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function getDueDate(borrowDate) {
  return addDays(new Date(borrowDate), BORROW_DURATION_DAYS);
}

export function calculatePenalty(dueDate) {
  const now = new Date();
  const due = new Date(dueDate);
  if (now <= due) return 0;
  const diffMs = now - due;
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  return diffDays * PENALTY_PER_DAY;
}

export function isOverdue(dueDate) {
  return new Date() > new Date(dueDate);
}

export function formatDate(dateStr) {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getDaysOverdue(dueDate) {
  const now = new Date();
  const due = new Date(dueDate);
  if (now <= due) return 0;
  return Math.ceil((now - due) / (1000 * 60 * 60 * 24));
}

export function generateId() {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}
