// The same rules the API enforces, so people see them while typing.
export const PASSWORD_RULES = [
  ['At least 8 characters', (value) => value.length >= 8],
  ['An uppercase letter', (value) => /[A-Z]/.test(value)],
  ['A lowercase letter', (value) => /[a-z]/.test(value)],
  ['A number', (value) => /\d/.test(value)],
  ['A symbol', (value) => /[^A-Za-z0-9\s]/.test(value)],
];

export const isStrongPassword = (value) => PASSWORD_RULES.every(([, passes]) => passes(value));

// Why a pair of new passwords cannot be used, or null when they can
export const passwordProblem = ({ password, confirmPassword }) => {
  if (!isStrongPassword(password)) return 'Please choose a password that meets every rule.';
  if (password !== confirmPassword) return 'The passwords are different.';
  return null;
};
