import { EmptyState, Grid, QueryView, Screen, Text } from '../components/ui';
import ContractCard from '../features/hiring/ContractCard';
import SignedUpload from '../features/hiring/SignedUpload';
import { useApi } from '../lib/queries';

const ContractsScreen = () => (
  <Screen>
    <Text tone="soft">Read the contract, sign it, and upload the signed copy.</Text>
    <QueryView query={useApi('/freelancer/hiring/history')} select={(data) => data.hiring_history} empty={<EmptyState icon="document-text-outline" title="No contracts yet">A complete profile helps companies choose you.</EmptyState>}>
      {(contracts) => (
        <Grid>
          {contracts.map((contract) => (
            <ContractCard key={contract.hire_id} contract={contract} person={{ name: contract.company_name || contract.company_contact }}><SignedUpload contract={contract} /></ContractCard>
          ))}
        </Grid>
      )}
    </QueryView>
  </Screen>
);

export default ContractsScreen;
