import { StyleSheet } from 'react-native';
import { mediaDevices, RTCPeerConnection, RTCView } from 'react-native-webrtc';

export { RTCPeerConnection };

const CAMERA = { facingMode: 'user', width: 1280, height: 720, frameRate: 30 };

// Asks for the camera and microphone. Without a camera, the call has sound only.
export const openCamera = async () => {
  try {
    return await mediaDevices.getUserMedia({ audio: true, video: CAMERA });
  } catch (error) {
    if (error.name === 'NotAllowedError' || error.name === 'SecurityError') throw error;
    return mediaDevices.getUserMedia({ audio: true, video: false });
  }
};

export const flipCamera = (track) => track.applyConstraints({ ...CAMERA, facingMode: track.getSettings().facingMode === 'environment' ? 'user' : 'environment' });

// `isSelf` shows a mirror image, and sits above the other video.
export const VideoView = ({ stream, isSelf = false, isWhole = false }) => (
  <RTCView streamURL={stream.toURL()} style={StyleSheet.absoluteFill} objectFit={isWhole ? 'contain' : 'cover'} mirror={isSelf} zOrder={isSelf ? 1 : 0} />
);
