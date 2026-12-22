import { AppState } from 'react-native';
import { io } from 'socket.io-client';
import { API_BASE_URL } from './api';
import { getToken } from './session';

let socket = null;
let appState = null;
let holds = 0;

// The connection rests while the app is in the background, which saves battery
// and data. It opens again, and everything catches up, when the app returns.
const follow = (state) => {
  if (state === 'active') socket?.connect();
  else if (state === 'background' && holds === 0) socket?.disconnect();
};

// One live connection for the whole app, signed in with the same token as the API.
export const getSocket = () => {
  if (!socket) {
    socket = io(API_BASE_URL, {
      // Read on every attempt, so a reconnect uses the current sign-in
      auth: (send) => send({ token: getToken() }),
      // Long polling needs every request to reach the same server, and there can be several
      transports: ['websocket'],
    });
    appState = AppState.addEventListener('change', follow);
  }
  return socket;
};

export const closeSocket = () => {
  appState?.remove();
  appState = null;
  socket?.disconnect();
  socket = null;
};

// Keeps the connection open in the background, as in a video call.
// Returns a function that lets it rest again.
export const holdOpen = () => {
  holds += 1;
  return () => {
    holds -= 1;
    follow(AppState.currentState);
  };
};

// Listens until the returned function is called. `connect` also runs when the
// connection opens, which is the moment to catch up on anything missed before it.
export const onLive = (handlers) => {
  const live = getSocket();
  Object.entries(handlers).forEach(([event, handler]) => live.on(event, handler));
  return () => Object.entries(handlers).forEach(([event, handler]) => live.off(event, handler));
};
