import { Avatar, Card, EmptyState, Item, QueryView, Screen, StatCard, StatGrid, StatusBadge } from '../components/ui';
import { formatDate } from '../lib/format';
import { useApi } from '../lib/queries';

const StaffOverviewScreen = ({ navigation }) => {
  const stats = useApi('/admin/stats').data?.stats;
  const hiring = useApi('/hiring/stats').data?.stats;
  const requests = useApi('/admin/associate-requests').data?.requests;
  return (
    <Screen>
      <StatGrid>
        <StatCard icon="file-tray-outline" label="Applications" value={stats && (stats.associate_requests.pending || 0)} note="Waiting for review" onPress={() => navigation.navigate('Companies')} />
        <StatCard icon="list-outline" label="Requests" value={requests?.filter((request) => request.status === 'pending').length} note="Waiting for people" onPress={() => navigation.navigate('Requests')} />
        <StatCard icon="people-outline" label="Freelancers" value={stats && (stats.users.freelancer || 0)} note={stats && `${stats.freelancer_availability.available || 0} available`} onPress={() => navigation.navigate('Freelancers')} />
        <StatCard icon="briefcase-outline" label="Hires" value={hiring?.total_hires} note={hiring && `${hiring.active_projects} active now`} />
      </StatGrid>
      <Card title="Recent hires">
        <QueryView query={useApi('/hiring/recent-hires')} select={(data) => data.hires} empty={<EmptyState icon="briefcase-outline" title="No hires yet" />}>
          {(hires) => hires.map((hire) => {
            const name = `${hire.freelancer_first_name} ${hire.freelancer_last_name}`;
            return <Item key={hire.hire_id} title={name} subtitle={`${hire.project_title}\n${hire.company_name}, ${formatDate(hire.hire_date)}`} picture={<Avatar name={name} />} badge={<StatusBadge status={hire.status} />} />;
          })}
        </QueryView>
      </Card>
    </Screen>
  );
};

export default StaffOverviewScreen;
