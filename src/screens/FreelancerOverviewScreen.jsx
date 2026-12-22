import { Button, Card, Screen, StatCard, StatGrid } from '../components/ui';
import ActivityList from '../features/account/ActivityList';
import { isOpen } from '../features/interviews/people';
import { useChat } from '../features/messages/ChatContext';
import { profileCompletion } from '../features/profile/completion';
import { humanize } from '../lib/format';
import { useApi } from '../lib/queries';

const FreelancerOverviewScreen = ({ navigation }) => {
  const { unread } = useChat();
  const profile = useApi('/freelancer/profile').data?.profile;
  const interviews = useApi('/interview').data?.interviews;
  const contracts = useApi('/freelancer/hiring/history').data?.hiring_history;
  const unsigned = contracts?.filter((contract) => contract.status === 'active' && !contract.signed_contract_pdf_path).length;
  return (
    <Screen>
      {profile && !profile.cv && (
        <Card title="Start with your CV" subtitle="We read it and fill in your profile.">
          <Button icon="cloud-upload" onPress={() => navigation.navigate('Profile')}>Add my CV</Button>
        </Card>
      )}
      <StatGrid>
        <StatCard icon="person-outline" label="Profile" value={profile && `${profileCompletion(profile).percent}%`} note={profile && humanize(profile.availability_status)} onPress={() => navigation.navigate('Profile')} />
        <StatCard icon="videocam-outline" label="Interviews" value={interviews?.filter(isOpen).length} note="Still to come" onPress={() => navigation.navigate('Interviews')} />
        <StatCard icon="document-text-outline" label="Contracts" value={contracts?.length} note={contracts && (unsigned > 0 ? `${unsigned} to sign` : 'Nothing to sign')} onPress={() => navigation.navigate('Contracts')} />
        <StatCard icon="chatbubble-ellipses-outline" label="Messages" value={unread} note="Unread" onPress={() => navigation.navigate('Messages')} />
      </StatGrid>
      <Button variant="outline" icon="star-outline" onPress={() => navigation.navigate('Feedback')}>Feedback from companies</Button>
      <ActivityList role="freelancer" />
    </Screen>
  );
};

export default FreelancerOverviewScreen;
