import { useState } from 'react';
import { Button, EmptyState, Facts, Grid, Item, QueryView, Row, Screen, StatusBadge } from '../components/ui';
import ReviewSheet from '../features/admin/ReviewSheet';
import { formatDate } from '../lib/format';
import { useApi } from '../lib/queries';

// Companies that asked to join
const ApplicationsScreen = () => {
  const [opened, setOpened] = useState(null);
  return (
    <Screen>
      <QueryView query={useApi('/associate-request/requests')} select={(data) => data.requests} empty={<EmptyState title="No applications yet" />}>
        {(applications) => (
          <Grid>
            {applications.map((application) => (
              <Item key={application.request_id} title={application.company_name || application.contact_person} subtitle={application.email} badge={<StatusBadge status={application.status} />}>
                <Facts items={[application.contact_person, application.industry, `Applied ${formatDate(application.created_at)}`]} />
                {application.status === 'pending' && <Row><Button onPress={() => setOpened(application)}>Review</Button></Row>}
              </Item>
            ))}
          </Grid>
        )}
      </QueryView>
      {opened && <ReviewSheet application={opened} onClose={() => setOpened(null)} />}
    </Screen>
  );
};

export default ApplicationsScreen;
