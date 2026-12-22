import { createVideoCall } from '../../src/features/calls/createVideoCall';

// Read when a call starts, so the class below exists by then
jest.mock('../../src/features/calls/webrtc', () => ({ get RTCPeerConnection() { return MockConnection; } }));

const mockConnections = [];
class MockConnection {
  constructor(options) {
    Object.assign(this, { options, signalingState: 'stable', connectionState: 'new', added: [], senders: [], close: jest.fn(), addIceCandidate: jest.fn(async () => {}) });
    mockConnections.push(this);
  }
  addTrack(track) { this.added.push(track); this.senders.push({ receiver: { track: { kind: track.kind } }, sender: { replaceTrack: jest.fn() } }); }
  addTransceiver(kind) { this.senders.push({ receiver: { track: { kind } }, sender: { replaceTrack: jest.fn() } }); }
  getTransceivers() { return this.senders; }
  async createOffer() { return { type: 'offer', sdp: 'o' }; }
  async createAnswer() { return { type: 'answer', sdp: 'a' }; }
  async setLocalDescription(description) { this.localDescription = description; this.signalingState = description.type === 'offer' ? 'have-local-offer' : 'stable'; }
  async setRemoteDescription(description) { this.remoteDescription = description; if (description.type === 'answer') this.signalingState = 'stable'; }
}

const start = async ({ reply = { ok: true, iceServers: ['stun'], peerPresent: false }, video = true } = {}) => {
  const listeners = {};
  const socket = {
    connected: true, sent: [], joins: [],
    on: (event, handler) => { listeners[event] = handler; },
    off: (event) => { delete listeners[event]; },
    emit: (...message) => socket.sent.push(message),
    timeout: () => ({ emitWithAck: async (_event, { resuming }) => { socket.joins.push(resuming); return reply; } }),
  };
  const audioTrack = { kind: 'audio' }, videoTrack = { kind: 'video' };
  const stream = { getAudioTracks: () => [audioTrack], getVideoTracks: () => (video ? [videoTrack] : []) };
  const statuses = [];
  const onRemoteStream = jest.fn();
  const call = createVideoCall({ socket, interviewId: 4, stream, onStatus: (...status) => statuses.push(status), onRemoteStream });
  call.start();
  const settle = () => new Promise((resolve) => setTimeout(resolve));
  await settle();
  const receive = async (event, data = {}) => { listeners[event]?.({ interviewId: 4, ...data }); await settle(); };
  return { call, socket, statuses, onRemoteStream, receive, listeners, last: () => statuses.at(-1) };
};

beforeEach(() => {
  mockConnections.length = 0;

});

describe('createVideoCall', () => {
  it('waits for the other person, then offers and connects', async () => {
    const { socket, receive, last } = await start();
    expect(last()).toEqual(['waiting']);
    await receive('call:peer-joined');
    expect(mockConnections[0].options).toEqual({ iceServers: ['stun'] });
    expect(mockConnections[0].added.map((track) => track.kind)).toEqual(['audio', 'video']);
    expect(socket.sent.at(-1)).toEqual(['call:signal', { interviewId: 4, description: { type: 'offer', sdp: 'o' } }]);
    await receive('call:signal', { description: { type: 'answer', sdp: 'a' } });
    mockConnections[0].connectionState = 'connected';
    mockConnections[0].onconnectionstatechange();
    expect(last()).toEqual(['connected']);
  });
  it('answers an offer, and keeps early candidates until it can use them', async () => {
    const { socket, receive } = await start({ reply: { ok: true, iceServers: [], peerPresent: true } });
    await receive('call:signal', { description: { type: 'offer', sdp: 'o' } });
    expect(socket.sent.at(-1)[1].description.type).toBe('answer');
    await receive('call:peer-joined');
    await receive('call:signal', { candidate: 'early' });
    expect(mockConnections[1].addIceCandidate).not.toHaveBeenCalled();
    await receive('call:signal', { description: { type: 'answer', sdp: 'a' } });
    expect(mockConnections[1].addIceCandidate).toHaveBeenCalledWith('early');
  });
  it('ignores signals for another interview', async () => {
    const { receive } = await start();
    await receive('call:peer-joined', { interviewId: 99 });
    expect(mockConnections).toHaveLength(0);
  });
  it('passes on the reason when the server refuses', async () => {
    const { last } = await start({ reply: { ok: false, message: 'Not your interview' } });
    expect(last()).toEqual(['refused', 'Not your interview']);
  });
  it('goes back to waiting when the other person leaves', async () => {
    const { receive, last, onRemoteStream } = await start();
    await receive('call:peer-joined');
    await receive('call:peer-left');
    expect(mockConnections[0].close).toHaveBeenCalled();
    expect(onRemoteStream).toHaveBeenLastCalledWith(null);
    expect(last()).toEqual(['waiting']);
  });
  it('keeps talking while the live connection is renewed', async () => {
    const { socket, statuses, receive } = await start();
    await receive('call:peer-joined');
    await receive('call:signal', { description: { type: 'answer', sdp: 'a' } });
    mockConnections[0].connectionState = 'connected';
    mockConnections[0].onconnectionstatechange();
    const before = statuses.length;
    await receive('disconnect');
    await receive('connect');
    await receive('call:peer-joined', { resuming: true });
    expect(socket.joins).toEqual([false, true]);
    expect(statuses).toHaveLength(before);
    expect(mockConnections).toHaveLength(1);
    await receive('call:peer-joined', { resuming: false });
    expect(mockConnections).toHaveLength(2);
  });
  it('asks who is still here when the two browsers lose each other', async () => {
    const { socket, receive, last } = await start();
    await receive('call:peer-joined');
    mockConnections[0].connectionState = 'failed';
    mockConnections[0].onconnectionstatechange();
    await receive('nothing');
    expect(socket.joins).toEqual([false, false]);
    expect(last()).toEqual(['waiting']);
  });
  it('shares a screen without interrupting the call, even with no camera', async () => {
    const { call, receive } = await start({ video: false });
    await receive('call:peer-joined');
    const screenTrack = { kind: 'video' };
    await call.setVideoTrack(screenTrack);
    const video = mockConnections[0].getTransceivers().find((item) => item.receiver.track.kind === 'video');
    expect(video.sender.replaceTrack).toHaveBeenCalledWith(screenTrack);
  });
  it('ends for both, or leaves quietly, and stops listening', async () => {
    const first = await start();
    first.call.endForEveryone();
    expect(first.socket.sent).toEqual([['call:end', { interviewId: 4 }]]);
    expect(first.listeners).toEqual({});
    const second = await start();
    second.call.close();
    second.call.close();
    expect(second.socket.sent).toEqual([['call:leave', { interviewId: 4 }]]);
    const third = await start();
    await third.receive('call:ended');
    expect(third.last()).toEqual(['ended']);
  });
});
