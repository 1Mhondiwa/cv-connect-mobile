import { configure } from '@testing-library/react-native';

// Waiting ends as soon as the text appears; a busy computer just gets more time
configure({ asyncUtilTimeout: 5000 });

// The phone's encrypted storage, kept in memory
jest.mock('expo-secure-store', () => {
  const store = new Map();
  return {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
    deleteItemAsync: async (key) => store.delete(key),
  };
});

// Icons load their font after the test has moved on
jest.mock('@expo/vector-icons/Ionicons', () => () => null);

jest.mock('react-native-webrtc', () => ({ RTCPeerConnection: class {}, RTCView: () => null, mediaDevices: { getUserMedia: jest.fn() } }));

// A stand-in for the live connection that a test can speak through
jest.mock('socket.io-client', () => {
  const listeners = new Map();
  const live = {
    sent: [],
    connected: true,
    connect: jest.fn(),
    disconnect: jest.fn(),
    on: (event, handler) => listeners.set(event, [...(listeners.get(event) || []), handler]),
    off: (event, handler) => listeners.set(event, (listeners.get(event) || []).filter((item) => item !== handler)),
    emit: (...message) => live.sent.push(message),
    receive: (event, data) => (listeners.get(event) || []).forEach((handler) => handler(data)),
  };
  return { io: jest.fn(() => live), live };
});

beforeEach(() => {
  jest.restoreAllMocks();
  require('socket.io-client').live.sent.length = 0;
});
