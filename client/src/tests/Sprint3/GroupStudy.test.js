import {
  formatDate,
  formatTime,
} from '../../components/GroupStudy/utils/dateUtils';

describe('formatDate', () => {
  it('formats a date with explicit time (midday) correctly', () => {
    const date = '2025-04-05T12:00:00';
    expect(formatDate(date)).toBe('Apr 5, 2025');
  });

  it('formats a short ISO string with no time', () => {
    const date = new Date('2025-04-05');
    const expected = date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    expect(formatDate('2025-04-05')).toBe(expected);
  });

  it('formats leap year date correctly', () => {
    const date = new Date('2024-02-29');
    const expected = date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
    expect(formatDate('2024-02-29')).toBe(expected);
  });

  it('returns "Invalid Date" for null input', () => {
    expect(formatDate(null)).toBe('Invalid Date');
  });

  it('returns "Invalid Date" for undefined input', () => {
    expect(formatDate(undefined)).toBe('Invalid Date');
  });

  it('returns "Invalid Date" for empty string', () => {
    expect(formatDate('')).toBe('Invalid Date');
  });
});

describe('formatTime', () => {
  it('formats 13:45 as "1:45 PM"', () => {
    expect(formatTime('13:45')).toMatch(/1:45 PM/);
  });

  it('formats 00:00 as "12:00 AM"', () => {
    expect(formatTime('00:00')).toMatch(/12:00 AM/);
  });

  it('returns "Invalid Date" for bad input', () => {
    expect(formatTime('invalid')).toBe('Invalid Date');
  });
});
