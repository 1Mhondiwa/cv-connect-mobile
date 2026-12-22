import { useEffect, useRef, useState } from 'react';
import { getSocket, holdOpen } from '../../lib/realtime';
import { createVideoCall } from './createVideoCall';
import { flipCamera, openCamera } from './webrtc';

const explain = (error) => {
  if (['NotAllowedError', 'SecurityError'].includes(error.name)) return 'CV Connect may not use your camera and microphone. Allow both in your phone’s settings, then try again.';
  return 'Your camera or microphone could not start. Close other apps that use them, then try again.';
};

// After these there is nothing more to do in this call.
const FINISHED = ['ended', 'replaced'];

// Opens the camera, joins the interview's call and keeps both until the screen closes.
export const useVideoCall = (interviewId) => {
  const [status, setStatus] = useState('preparing');
  const [error, setError] = useState('');
  const [localStream, setLocalStream] = useState(null);
  const [remoteStream, setRemoteStream] = useState(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [seconds, setSeconds] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const callRef = useRef(null);
  const isConnected = status === 'connected';
  const isFinished = FINISHED.includes(status);

  useEffect(() => {
    let isClosed = false;
    let stream;
    const letGo = holdOpen();

    const begin = async () => {
      try {
        stream = await openCamera();
        if (isClosed) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        setLocalStream(stream);
        setIsVideoOn(stream.getVideoTracks().length > 0);
        callRef.current = createVideoCall({
          socket: getSocket(),
          interviewId,
          stream,
          onRemoteStream: setRemoteStream,
          onStatus: (next, message) => {
            setStatus(next);
            if (next === 'refused') setError(message);
          },
        });
        callRef.current.start();
      } catch (failure) {
        if (!isClosed) setError(explain(failure));
      }
    };
    begin();

    return () => {
      isClosed = true;
      callRef.current?.close();
      callRef.current = null;
      stream?.getTracks().forEach((track) => track.stop());
      letGo();
    };
  }, [interviewId, attempt]);

  // Lets go of the camera as soon as the call is over, even if the screen stays open
  useEffect(() => {
    if (isFinished) localStream?.getTracks().forEach((track) => track.stop());
  }, [isFinished, localStream]);

  useEffect(() => {
    if (!isConnected) return undefined;
    const timer = setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(timer);
  }, [isConnected]);

  const toggle = (track, setState) => {
    if (!track) return;
    track.enabled = !track.enabled;
    setState(track.enabled);
  };
  const camera = localStream?.getVideoTracks()[0];

  return {
    status, error, seconds, localStream, remoteStream, isMuted, isVideoOn, isConnected, isFinished,
    hasCamera: Boolean(camera),
    toggleSound: () => toggle(localStream?.getAudioTracks()[0], (isOn) => setIsMuted(!isOn)),
    toggleVideo: () => toggle(camera, setIsVideoOn),
    flip: camera && flipCamera ? () => flipCamera(camera) : null,
    endForEveryone: () => callRef.current?.endForEveryone(),
    retry: () => {
      setStatus('preparing');
      setError('');
      setRemoteStream(null);
      setIsMuted(false);
      setAttempt((value) => value + 1);
    },
  };
};
