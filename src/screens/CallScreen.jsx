import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Button, EmptyState, Screen } from '../components/ui';
import api from '../lib/api';
import { useAuth } from '../lib/AuthContext';
import { useAction } from '../lib/useAction';

// Expo Go does not contain the video call code, and would crash if it loaded.
const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
const VideoCall = isExpoGo ? null : require('../features/calls/VideoCall').default;

const CallScreen = ({ navigation, route }) => {
  const { user } = useAuth();
  const { run } = useAction('/interview');
  const { interview } = route.params;

  if (!VideoCall) {
    return (
      <Screen canRefresh={false}>
        <EmptyState icon="videocam-off-outline" title="Calls need the installed app" action={<Button onPress={navigation.goBack}>Back</Button>}>Expo Go cannot make video calls. Build the app once with “npm run android” or “npm run ios”.</EmptyState>
      </Screen>
    );
  }
  const finish = () => {
    navigation.goBack();
    run(() => api.put('/interview/status', { interview_id: interview.interview_id, status: 'completed' }));
  };
  return <VideoCall interview={interview} isCompany={user.user_type === 'associate'} onClose={navigation.goBack} onEnd={finish} />;
};

export default CallScreen;
