import { Button, Screen, StatCard, StatGrid } from '../components/ui';
import ActivityList from '../features/account/ActivityList';
import { isOpen } from '../features/interviews/people';
import { useChat } from '../features/messages/ChatContext';
import { useApi } from '../lib/queries';

const CompanyOverviewScreen = ({ navigation }) => {
  const { unread } = useChat();
  const requests = useApi('/associate/freelancer-requests').data?.requests;
  const interviews = useApi('/interview').data?.interviews;
  const hired = useApi('/associate/hired-freelancers').data?.hired_freelancers;
  return (
    <Screen>
      <StatGrid>
        <StatCard icon="list-outline" label="Requests" value={requests?.length} note={requests && `${requests.filter((request) => Number(request.recommendation_count) > 0).length} with people to see`} onPress={() => navigation.navigate('Requests')} />
        <StatCard icon="videocam-outline" label="Interviews" value={interviews?.filter(isOpen).length} note="Still to come" onPress={() => navigation.navigate('Interviews')} />
        <StatCard icon="briefcase-outline" label="Hired" value={hired?.length} note={hired && `${hired.filter((hire) => hire.status === 'active').length} active now`} onPress={() => navigation.navigate('Hired')} />
        <StatCard icon="chatbubble-ellipses-outline" label="Messages" value={unread} note="Unread" onPress={() => navigation.navigate('Messages')} />
      </StatGrid>
      <Button icon="add" onPress={() => navigation.navigate('NewRequest')}>New request</Button>
      <ActivityList role="associate" />
    </Screen>
  );
};

export default CompanyOverviewScreen;
