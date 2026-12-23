import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button, Fill, Row, Stack, Text } from '../../components/ui';
import CallButton from './CallButton';
import { useScreenOn } from './useScreenOn';
import { useVideoCall } from './useVideoCall';
import { VideoView } from './webrtc';

const WHITE = { color: '#ffffff' };

const formatDuration = (seconds) => [Math.floor(seconds / 60), seconds % 60].map((part) => String(part).padStart(2, '0')).join(':');

const explainStatus = (status, other) => ({
  preparing: ['Starting your camera'],
  waiting: [`Waiting for the ${other}`, 'The interview starts as soon as they join.'],
  connecting: [`Connecting to the ${other}`],
  reconnecting: ['The connection dropped', 'Reconnecting…'],
  ended: ['The interview has ended'],
  replaced: ['You joined this call on another device'],
}[status]);

// `onEnd` is for the company, whose red button ends the interview for both.
const VideoCall = ({ interview, isCompany, onClose, onEnd }) => {
  useScreenOn();
  const call = useVideoCall(interview.interview_id);
  // Filling a tall phone cuts off the sides, which matters when a screen is shared
  const [isWhole, setIsWhole] = useState(false);
  const other = isCompany ? 'freelancer' : 'company';
  const [heading, note] = (call.error ? ['The call could not start', call.error] : explainStatus(call.status, other)) || [];
  const isOver = call.isFinished || Boolean(call.error);

  const end = () => {
    call.endForEveryone();
    onEnd();
  };

  return (
    <SafeAreaView style={styles.call}>
      <StatusBar style="light" />
      <Row spread wrap={false} style={styles.bar}>
        <Fill><Text variant="strong" numberOfLines={1} style={WHITE}>{interview.request_title}</Text></Fill>
        {call.seconds > 0 && <Text variant="label" style={styles.time}>{formatDuration(call.seconds)}</Text>}
        <Button variant="quiet" icon="close" label="Close" onPress={onClose} />
      </Row>

      <View style={styles.stage}>
        {call.remoteStream && !isOver && <VideoView stream={call.remoteStream} isWhole={isWhole} />}
        {heading && (
          <Stack gap={8} style={styles.message} accessibilityLiveRegion="polite">
            <Text variant="heading" center style={WHITE}>{heading}</Text>
            {note && <Text center style={WHITE}>{note}</Text>}
            {Boolean(call.error) && <Button variant="quiet" icon="refresh" onPress={call.retry}>Try again</Button>}
            {call.isFinished && <Button variant="quiet" onPress={onClose}>Close</Button>}
          </Stack>
        )}
        {call.remoteStream && !isOver && (
          <View style={styles.fit}>
            <CallButton icon={isWhole ? 'expand' : 'contract'} label={isWhole ? 'Fill the screen' : 'Show the whole picture'} onPress={() => setIsWhole(!isWhole)} />
          </View>
        )}
        {call.hasCamera && call.isVideoOn && !isOver && <View style={styles.self}><VideoView stream={call.localStream} isSelf /></View>}
      </View>

      <Row gap={16} style={styles.controls}>
        <CallButton icon={call.isMuted ? 'mic-off' : 'mic'} label={call.isMuted ? 'Unmute' : 'Mute'} isOff={call.isMuted} disabled={!call.localStream || isOver} onPress={call.toggleSound} />
        <CallButton icon={call.isVideoOn ? 'videocam' : 'videocam-off'} label={call.isVideoOn ? 'Turn off camera' : 'Turn on camera'} isOff={!call.isVideoOn} disabled={!call.hasCamera || isOver} onPress={call.toggleVideo} />
        {call.flip && <CallButton icon="camera-reverse" label="Flip camera" disabled={isOver} onPress={call.flip} />}
        <CallButton icon="call" isDanger label={isCompany ? 'End interview for everyone' : 'Leave interview'} onPress={isCompany ? end : onClose} />
      </Row>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  call: { flex: 1, backgroundColor: '#0a0c10' },
  bar: { padding: 12 },
  time: { paddingHorizontal: 10, paddingVertical: 2, borderRadius: 8, overflow: 'hidden', color: '#ffffff', backgroundColor: '#047857' },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', marginHorizontal: 12, borderRadius: 16, backgroundColor: '#171a20' },
  message: { alignItems: 'center', maxWidth: 420, padding: 24, borderRadius: 16, backgroundColor: 'rgba(10, 12, 16, 0.7)' },
  self: { position: 'absolute', right: 12, bottom: 12, width: 110, height: 150, overflow: 'hidden', borderRadius: 12, backgroundColor: '#252a32' },
  fit: { position: 'absolute', left: 12, bottom: 12 },
  controls: { justifyContent: 'center', padding: 16 },
});

export default VideoCall;
