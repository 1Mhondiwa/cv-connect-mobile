import { errorMessage, fileUrl, formatDate, formatRate, humanize, plural, splitList } from '../../src/lib/format';

describe('format', () => {
  it('writes rates with their unit', () => {
    expect(formatRate('650.00')).toBe('R650 / hour');
    expect(formatRate(185000, 'fixed')).toBe('R185 000 fixed');
    expect(formatRate(null)).toBeNull();
  });
  it('shows a dash for a missing or broken date', () => {
    expect(formatDate(null)).toBe('–');
    expect(formatDate('soon')).toBe('–');
    expect(formatDate('2026-12-01')).toBe('1 Dec 2026');
  });
  it('turns codes into words', () => {
    expect(humanize('no_hire')).toBe('No hire');
    expect(plural(1, 'project')).toBe('1 project');
    expect(plural('2', 'project')).toBe('2 projects');
    expect(splitList(' React, ,Node.js ')).toEqual(['React', 'Node.js']);
  });
  it('prefers the most exact error the API gave', () => {
    expect(errorMessage({ response: { data: { errors: [{ msg: 'Phone is not valid' }], message: 'Validation failed' } } })).toBe('Phone is not valid');
    expect(errorMessage(new Error('x'), 'Try again')).toBe('Try again');
  });
  it('points uploaded files at the API and leaves full addresses alone', () => {
    expect(fileUrl('/uploads/a.png')).toMatch(/^http.+\/uploads\/a\.png$/);
    expect(fileUrl('https://example.com/a.png')).toBe('https://example.com/a.png');
  });
});
