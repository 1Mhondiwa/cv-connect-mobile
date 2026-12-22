import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Button, EmptyState, Grid, QueryView, Row, Screen, Sheet, Text, useNotify } from '../components/ui';
import HireForm from '../features/hiring/HireForm';
import ScheduleForm from '../features/interviews/ScheduleForm';
import Recommendations from '../features/requests/Recommendations';
import RequestCard from '../features/requests/RequestCard';
import api from '../lib/api';
import { errorMessage, fullName, plural } from '../lib/format';
import { refresh, useApi } from '../lib/queries';

const titleOf = ({ view, request, person }) => ({
  people: `People for “${request.title}”`,
  interview: `Interview ${fullName(person)}`,
  hire: `Hire ${fullName(person)}`,
}[view]);

// A company's own requests, and the path from a recommendation to a hire
const CompanyRequestsScreen = ({ navigation }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  // { view: 'people' | 'interview' | 'hire', request, person? }
  const [opened, setOpened] = useState(null);
  const show = (view) => (person) => setOpened({ ...opened, view, person });
  const close = () => setOpened(null);
  const backToPeople = () => setOpened({ view: 'people', request: opened.request });

  const message = async (person) => {
    try {
      const { data } = await api.post('/message/conversations', { freelancer_id: person.freelancer_id });
      await refresh(client, '/message/conversations');
      close();
      navigation.navigate('Conversation', { id: data.conversation.conversation_id, title: fullName(person) });
    } catch (error) {
      notify(errorMessage(error), 'bad');
    }
  };

  return (
    <Screen>
      <Row><Button icon="add" onPress={() => navigation.navigate('NewRequest')}>New request</Button></Row>
      <QueryView query={useApi('/associate/freelancer-requests')} select={(data) => data.requests} empty={<EmptyState icon="list-outline" title="No requests yet">Tell us who you need and we will recommend people.</EmptyState>}>
        {(requests) => (
          <Grid>
            {requests.map((request) => (
              <RequestCard key={request.request_id} request={request}>
                {Number(request.recommendation_count) > 0
                  ? <Row><Button icon="people" onPress={() => setOpened({ view: 'people', request })}>{`See ${plural(request.recommendation_count, 'recommendation')}`}</Button></Row>
                  : <Text tone="soft">We are looking for the right people.</Text>}
              </RequestCard>
            ))}
          </Grid>
        )}
      </QueryView>
      {opened && (
        // One sheet whose content changes: iPhones cannot open a second while the first closes
        <Sheet title={titleOf(opened)} onClose={opened.view === 'people' ? close : backToPeople}>
          {opened.view === 'people' && <Recommendations request={opened.request} onMessage={message} onInterview={show('interview')} onHire={show('hire')} />}
          {opened.view === 'interview' && <ScheduleForm freelancer={opened.person} request={opened.request} onSent={close} />}
          {opened.view === 'hire' && <HireForm freelancer={opened.person} request={opened.request} onHired={close} />}
        </Sheet>
      )}
    </Screen>
  );
};

export default CompanyRequestsScreen;
