import { Avatar, Button, Facts, Item, Row, StatusBadge, Text } from '../../components/ui';
import { formatDate, formatRate } from '../../lib/format';
import { openFile } from '../../lib/openFile';

// One contract, seen by either side. `person` is the other party.
const ContractCard = ({ contract, person, children }) => (
  <Item title={person.name} subtitle={contract.project_title} picture={<Avatar name={person.name} src={person.picture} />} badge={<StatusBadge status={contract.status} />}>
    <Text>{contract.project_description}</Text>
    <Facts
      items={[
        formatRate(contract.agreed_rate, contract.rate_type),
        `${formatDate(contract.start_date)} to ${formatDate(contract.actual_end_date || contract.expected_end_date)}`,
        contract.signed_contract_pdf_path ? `Signed ${formatDate(contract.signed_contract_uploaded_at)}` : 'Waiting for signature',
      ]}
    />
    <Row>
      {children}
      {contract.contract_pdf_path && <Button variant="outline" icon="document-text-outline" onPress={() => openFile(contract.contract_pdf_path)}>Contract</Button>}
      {contract.signed_contract_pdf_path && <Button variant="outline" icon="document-text-outline" onPress={() => openFile(contract.signed_contract_pdf_path)}>Signed contract</Button>}
    </Row>
  </Item>
);

export default ContractCard;
