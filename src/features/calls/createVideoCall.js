import { RTCPeerConnection } from './webrtc';

// A one-to-one video call. The server only introduces the two people; audio and
// video then travel directly between their devices.
//
// Every offer starts a fresh connection. That makes joining late, dropping out
// and coming back the same simple path: whoever is already in the call offers,
// and the person arriving answers.
//
// The live connection may drop and return during a call. As long as the two
// devices still reach each other, nobody notices.
export const createVideoCall = ({ socket, interviewId, stream, onStatus, onRemoteStream }) => {
  let peer = null;
  let iceServers = [];
  let videoTrack = stream.getVideoTracks()[0] || null;
  let closed = false;
  let waitingCandidates = [];
  let work = Promise.resolve();

  const send = (signal) => socket.emit('call:signal', { interviewId, ...signal });

  const isTalking = () => peer?.connectionState === 'connected';

  // Signals must be handled in the order they arrive.
  const inOrder = (task) => {
    work = work.then(() => (closed ? undefined : task())).catch((error) => console.error('Call signal failed:', error));
    return work;
  };

  const closePeer = () => {
    if (!peer) return;
    peer.onicecandidate = null;
    peer.ontrack = null;
    peer.onconnectionstatechange = null;
    peer.close();
    peer = null;
    waitingCandidates = [];
  };

  const openPeer = ({ offering }) => {
    closePeer();
    const connection = new RTCPeerConnection({ iceServers });
    peer = connection;

    connection.onicecandidate = ({ candidate }) => {
      if (candidate) send({ candidate });
    };
    connection.ontrack = ({ streams }) => onRemoteStream(streams[0]);
    connection.onconnectionstatechange = () => {
      if (connection !== peer) return;
      const state = connection.connectionState;
      if (state === 'connected') onStatus('connected');
      if (state === 'disconnected') onStatus('reconnecting');
      if (state === 'failed') {
        onStatus('reconnecting');
        // Asks who is still here. If the other person is, they offer again.
        if (offering && socket.connected) join();
      }
    };

    stream.getAudioTracks().forEach((track) => connection.addTrack(track, stream));
    if (videoTrack) connection.addTrack(videoTrack, stream);
    // With no camera there is still room for video, so screen sharing works.
    else if (offering) connection.addTransceiver('video', { streams: [stream] });
    return connection;
  };

  const makeOffer = async () => {
    onStatus('connecting');
    const connection = openPeer({ offering: true });
    await connection.setLocalDescription(await connection.createOffer());
    send({ description: connection.localDescription });
  };

  const handleSignal = async ({ description, candidate }) => {
    if (description?.type === 'offer') {
      onStatus('connecting');
      const connection = openPeer({ offering: false });
      await connection.setRemoteDescription(description);
      const video = connection.getTransceivers().find((item) => item.receiver.track.kind === 'video');
      if (video) video.direction = 'sendrecv';
      await connection.setLocalDescription(await connection.createAnswer());
      send({ description: connection.localDescription });
    } else if (description && peer?.signalingState === 'have-local-offer') {
      await peer.setRemoteDescription(description);
    } else if (candidate && peer && !peer.remoteDescription) {
      waitingCandidates.push(candidate);
      return;
    } else if (candidate && peer) {
      // A late candidate from a connection that was replaced is safe to skip.
      await peer.addIceCandidate(candidate).catch(() => {});
      return;
    }
    const ready = waitingCandidates;
    waitingCandidates = [];
    for (const item of ready) await peer?.addIceCandidate(item).catch(() => {});
  };

  const join = async () => {
    const resuming = isTalking();
    try {
      const reply = await socket.timeout(15000).emitWithAck('call:join', { interviewId, resuming });
      if (closed) return;
      if (!reply.ok) {
        onStatus('refused', reply.message);
        return;
      }
      iceServers = reply.iceServers;
      if (!resuming) onStatus(reply.peerPresent ? 'connecting' : 'waiting');
    } catch {
      // The connection dropped before the answer: the next 'connect' joins again.
      if (!closed && !isTalking()) onStatus('reconnecting');
    }
  };

  const forThisCall = (handler) => (data) => {
    if (data.interviewId === interviewId && !closed) handler(data);
  };
  const finish = (status) => () => {
    onStatus(status);
    close({ notify: false });
  };
  const events = {
    connect: () => join(),
    disconnect: () => {
      if (!isTalking()) onStatus('reconnecting');
    },
    'call:peer-joined': forThisCall(({ resuming }) => {
      if (!resuming || !isTalking()) inOrder(makeOffer);
    }),
    'call:signal': forThisCall((data) => inOrder(() => handleSignal(data))),
    'call:peer-left': forThisCall(() => inOrder(() => {
      closePeer();
      onRemoteStream(null);
      onStatus('waiting');
    })),
    'call:ended': forThisCall(finish('ended')),
    'call:replaced': forThisCall(finish('replaced')),
  };

  const close = ({ notify = true } = {}) => {
    if (closed) return;
    closed = true;
    Object.entries(events).forEach(([event, handler]) => socket.off(event, handler));
    closePeer();
    if (notify) socket.emit('call:leave', { interviewId });
  };

  return {
    start: () => {
      Object.entries(events).forEach(([event, handler]) => socket.on(event, handler));
      if (socket.connected) join();
    },
    // Swaps camera and screen without interrupting the call.
    setVideoTrack: async (track) => {
      videoTrack = track;
      const video = peer?.getTransceivers().find((item) => item.receiver.track.kind === 'video');
      await video?.sender.replaceTrack(track);
    },
    endForEveryone: () => {
      socket.emit('call:end', { interviewId });
      close({ notify: false });
    },
    close,
  };
};
