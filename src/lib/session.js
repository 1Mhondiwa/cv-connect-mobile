import * as SecureStore from 'expo-secure-store';

// The sign-in kept between visits, in the phone's encrypted storage.
// A session that cannot be read counts as signed out.
export const getToken = () => {
  try {
    return SecureStore.getItem('token');
  } catch {
    return null;
  }
};

export const readSession = () => {
  try {
    const user = JSON.parse(SecureStore.getItem('user'));
    return getToken() && user ? user : null;
  } catch {
    return null;
  }
};

export const saveSession = ({ token, user }) => {
  if (token) SecureStore.setItem('token', token);
  SecureStore.setItem('user', JSON.stringify(user));
};

export const clearSession = () => Promise.all(['token', 'user'].map((key) => SecureStore.deleteItemAsync(key)));
