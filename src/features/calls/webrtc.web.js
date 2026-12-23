import { createElement, useEffect, useRef } from 'react';

// The browser preview uses the browser's own version of everything in webrtc.js.
export const RTCPeerConnection = globalThis.RTCPeerConnection;

export const openCamera = async () => {
  try {
    return await navigator.mediaDevices.getUserMedia({ audio: true, video: { facingMode: 'user' } });
  } catch (error) {
    if (error.name === 'NotAllowedError') throw error;
    return navigator.mediaDevices.getUserMedia({ audio: true, video: false });
  }
};

// A computer has nothing to flip to.
export const flipCamera = null;

export const VideoView = ({ stream, isSelf = false, isWhole = false }) => {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.srcObject = stream;
  }, [stream]);
  return createElement('video', {
    ref, autoPlay: true, playsInline: true, muted: isSelf, 'aria-label': isSelf ? 'Your video' : 'Their video',
    style: { position: 'absolute', width: '100%', height: '100%', objectFit: isWhole ? 'contain' : 'cover', transform: isSelf ? 'scaleX(-1)' : undefined },
  });
};
