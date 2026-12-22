import * as SecureStore from 'expo-secure-store';
import { AppState } from 'react-native';
import { io, live } from 'socket.io-client';
import api, { setSignedOutHandler } from '../../src/lib/api';
import { closeSocket, getSocket, holdOpen } from '../../src/lib/realtime';
import { clearSession, readSession, saveSession } from '../../src/lib/session';

beforeEach(clearSession);

describe('session', () => {
  it('keeps and clears a sign-in', async () => {
    saveSession({ token: 't', user: { user_id: 4 } });
    expect(readSession()).toEqual({ user_id: 4 });
    await clearSession();
    expect(readSession()).toBeNull();
  });
  it('treats damaged storage as signed out', () => {
    SecureStore.setItem('token', 't');
    SecureStore.setItem('user', '{broken');
    expect(readSession()).toBeNull();
  });
});

describe('api', () => {
  it.each([
    ['a refused token', 401, '/interview', 1],
    ['a wrong password', 401, '/auth/login', 0],
    ['a forbidden action', 403, '/admin/stats', 0],
  ])('after %s', async (_name, status, path, times) => {
    const signedOut = jest.fn();
    setSignedOutHandler(signedOut);
    saveSession({ token: 't', user: {} });
    const adapter = async (config) => {
      throw Object.assign(new Error('refused'), { config, response: { status, data: {} } });
    };
    await expect(api.get(path, { adapter })).rejects.toThrow();
    expect(signedOut).toHaveBeenCalledTimes(times);
  });
});

describe('the live connection', () => {
  const start = () => {
    let change;
    jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, handler) => {
      change = handler;
      return { remove: jest.fn() };
    });
    io.mockImplementation(() => live);
    live.connect = jest.fn();
    live.disconnect = jest.fn();
    getSocket();
    return (state) => change(state);
  };
  afterEach(closeSocket);

  it('rests in the background and returns with the app', () => {
    const go = start();
    go('background');
    expect(live.disconnect).toHaveBeenCalledTimes(1);
    go('active');
    expect(live.connect).toHaveBeenCalledTimes(1);
  });
  it('stays open in the background during a call', () => {
    const go = start();
    const letGo = holdOpen();
    go('background');
    expect(live.disconnect).not.toHaveBeenCalled();
    letGo();
    go('background');
    expect(live.disconnect).toHaveBeenCalledTimes(1);
  });
});
