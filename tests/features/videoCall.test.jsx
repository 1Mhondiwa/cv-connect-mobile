import { fireEvent, render, screen } from '@testing-library/react-native';
import VideoCall from '../../src/features/calls/VideoCall';
import { useVideoCall } from '../../src/features/calls/useVideoCall';

jest.mock('../../src/features/calls/useVideoCall', () => ({ useVideoCall: jest.fn() }));
jest.mock('../../src/features/calls/webrtc', () => ({
  VideoView: ({ isSelf, isWhole }) => {
    const { Text } = require('react-native');
    return <Text>{isSelf ? 'Me' : `Them, ${isWhole ? 'whole' : 'filling the screen'}`}</Text>;
  },
}));

const talking = { status: 'connected', error: '', seconds: 65, localStream: {}, remoteStream: {}, hasCamera: true, isVideoOn: true, isMuted: false, endForEveryone: jest.fn() };
const start = (call, props) => {
  useVideoCall.mockReturnValue({ ...talking, ...call });
  render(<VideoCall interview={{ interview_id: 4, request_title: 'Checkout' }} onClose={jest.fn()} onEnd={jest.fn()} {...props} />);
};

it('fills the phone with the other person, and can show the whole picture', () => {
  start();
  expect(screen.getByText('Them, filling the screen')).toBeOnTheScreen();
  expect(screen.getByText('01:05')).toBeOnTheScreen();
  fireEvent.press(screen.getByRole('button', { name: 'Show the whole picture' }));
  expect(screen.getByText('Them, whole')).toBeOnTheScreen();
  fireEvent.press(screen.getByRole('button', { name: 'Fill the screen' }));
  expect(screen.getByText('Them, filling the screen')).toBeOnTheScreen();
});

it('explains why a call could not start, and offers to try again', () => {
  const retry = jest.fn();
  start({ status: 'preparing', error: 'Allow your camera.', localStream: null, remoteStream: null, hasCamera: false, retry });
  expect(screen.getByText('Allow your camera.')).toBeOnTheScreen();
  fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(retry).toHaveBeenCalledTimes(1);
});

it('lets only the company end the interview for both', () => {
  const onEnd = jest.fn();
  const endForEveryone = jest.fn();
  start({ endForEveryone }, { isCompany: true, onEnd });
  fireEvent.press(screen.getByRole('button', { name: 'End interview for everyone' }));
  expect(endForEveryone).toHaveBeenCalledTimes(1);
  expect(onEnd).toHaveBeenCalledTimes(1);
});
