// The browser preview has no encrypted storage, so it keeps the sign-in like the web app does.
export const getToken = () => localStorage.getItem('token');

export const readSession = () => {
  try {
    const user = JSON.parse(localStorage.getItem('user'));
    return getToken() && user ? user : null;
  } catch {
    return null;
  }
};

export const saveSession = ({ token, user }) => {
  if (token) localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
};

export const clearSession = async () => ['token', 'user'].forEach((key) => localStorage.removeItem(key));
