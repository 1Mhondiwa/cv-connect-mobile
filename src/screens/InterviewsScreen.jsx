import { useState } from 'react';
import { Choice, EmptyState, Grid, QueryView, Screen } from '../components/ui';
import FeedbackSheet from '../features/interviews/FeedbackSheet';
import InterviewCard from '../features/interviews/InterviewCard';
import InterviewDetails from '../features/interviews/InterviewDetails';
import { isOpen } from '../features/interviews/people';
import { useAuth } from '../lib/AuthContext';
import { useApi } from '../lib/queries';

const FILTERS = [['all', 'All'], ['open', 'Still to come'], ['closed', 'Finished']];

const InterviewsScreen = ({ navigation }) => {
  const { user } = useAuth();
  const isCompany = user.user_type === 'associate';
  const [filter, setFilter] = useState('all');
  // { view: 'details' | 'feedback', interview }
  const [opened, setOpened] = useState(null);
  const close = () => setOpened(null);

  return (
    <Screen>
      <Choice label="Show" options={FILTERS} value={filter} onChange={setFilter} />
      <QueryView
        query={useApi('/interview')}
        select={(data) => data.interviews.filter((interview) => filter === 'all' || isOpen(interview) === (filter === 'open'))}
        empty={<EmptyState icon="calendar-outline" title="No interviews here">{isCompany ? 'Invite a recommended freelancer from one of your requests.' : 'Invitations from companies appear here.'}</EmptyState>}
      >
        {(interviews) => (
          <Grid>
            {interviews.map((interview) => (
              <InterviewCard key={interview.interview_id} interview={interview} userType={user.user_type} onCall={(item) => navigation.navigate('Call', { interview: item })} onOpen={(view, item) => setOpened({ view, interview: item })} />
            ))}
          </Grid>
        )}
      </QueryView>
      {opened?.view === 'details' && <InterviewDetails interview={opened.interview} onClose={close} />}
      {opened?.view === 'feedback' && <FeedbackSheet interview={opened.interview} isCompany={isCompany} onClose={close} />}
    </Screen>
  );
};

export default InterviewsScreen;
