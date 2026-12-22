import { EmptyState, Grid, QueryView, Screen } from '../components/ui';
import ContractCard from '../features/hiring/ContractCard';
import { fullName } from '../lib/format';
import { useApi } from '../lib/queries';

// The people a company has hired
const HiredScreen = () => (
  <Screen>
    <QueryView query={useApi('/associate/hired-freelancers')} select={(data) => data.hired_freelancers} empty={<EmptyState icon="briefcase-outline" title="Nobody hired yet">Open a request to see who we recommend.</EmptyState>}>
      {(contracts) => (
        <Grid>{contracts.map((contract) => <ContractCard key={contract.hire_id} contract={contract} person={{ name: fullName(contract), picture: contract.profile_picture_url }} />)}</Grid>
      )}
    </QueryView>
  </Screen>
);

export default HiredScreen;
