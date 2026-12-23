import { EmptyState, Grid, QueryView } from '../../components/ui';
import api from '../../lib/api';
import { useApi } from '../../lib/queries';
import { useAction } from '../../lib/useAction';
import RecommendationCard from './RecommendationCard';

const REQUESTS = '/associate/freelancer-requests';

// The people staff suggest for one request
const Recommendations = ({ request, ...actions }) => {
  const path = `${REQUESTS}/${request.request_id}/recommendations`;
  const { run, isBusy } = useAction(path, REQUESTS);
  const respond = (person, response) =>
    run(() => api.post(`${REQUESTS}/${request.request_id}/respond`, { freelancer_id: person.freelancer_id, response, notes: '' }));

  return (
    <QueryView query={useApi(path)} select={(data) => data.recommendations} empty={<EmptyState icon="people-outline" title="Nobody recommended yet" />}>
      {(people) => (
        <Grid>
          {people.map((person) => <RecommendationCard key={person.recommendation_id} person={person} isBusy={isBusy} onRespond={respond} {...actions} />)}
        </Grid>
      )}
    </QueryView>
  );
};

export default Recommendations;
