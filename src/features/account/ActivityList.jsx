import { Card, EmptyState, Fill, QueryView, Row, StatusBadge, Text } from '../../components/ui';
import { formatDateTime, humanize } from '../../lib/format';
import { useApi } from '../../lib/queries';

const ActivityList = ({ role }) => (
  <Card title="Recent activity">
    <QueryView query={useApi(`/${role}/activity`)} select={(data) => data.activities} empty={<EmptyState icon="time-outline" title="Nothing here yet" />}>
      {(activities) => activities.map((activity) => (
        <Row key={activity.activity_id} wrap={false} gap={12}>
          <Fill>
            <Text>{activity.details || humanize(activity.activity_type)}</Text>
            <Text variant="small">{formatDateTime(activity.activity_date)}</Text>
          </Fill>
          <StatusBadge status={activity.status} />
        </Row>
      ))}
    </QueryView>
  </Card>
);

export default ActivityList;
