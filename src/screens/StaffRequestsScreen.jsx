import { useState } from 'react';
import { Button, EmptyState, Grid, QueryView, Row, Screen } from '../components/ui';
import RecommendSheet from '../features/requests/RecommendSheet';
import RequestCard from '../features/requests/RequestCard';
import { useApi } from '../lib/queries';

// Companies that are looking for a freelancer
const StaffRequestsScreen = () => {
  const [opened, setOpened] = useState(null);
  return (
    <Screen>
      <QueryView query={useApi('/admin/associate-requests')} select={(data) => data.requests} empty={<EmptyState icon="list-outline" title="No requests yet" />}>
        {(requests) => (
          <Grid>
            {requests.map((request) => (
              <RequestCard key={request.request_id} request={request} showCompany>
                {['pending', 'reviewed', 'provided'].includes(request.status) && <Row><Button icon="person-add" onPress={() => setOpened(request)}>Recommend people</Button></Row>}
              </RequestCard>
            ))}
          </Grid>
        )}
      </QueryView>
      {opened && <RecommendSheet request={opened} onClose={() => setOpened(null)} />}
    </Screen>
  );
};

export default StaffRequestsScreen;
