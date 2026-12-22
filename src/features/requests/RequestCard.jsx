import { Facts, Item, StatusBadge, Tags, Text } from '../../components/ui';
import { formatDate, humanize } from '../../lib/format';

// A company's request for a freelancer, as both the company and staff see it
const RequestCard = ({ request, showCompany = false, children }) => (
  <Item title={request.title} subtitle={showCompany && request.company_name} badge={<StatusBadge status={request.status} label={{ provided: 'People recommended' }[request.status]} />}>
    <Text>{request.description}</Text>
    <Tags items={request.required_skills} />
    <Facts
      items={[
        `${request.min_experience}+ years`, request.preferred_location || 'Any location', request.budget_range,
        `${humanize(request.urgency_level)} priority`, `Sent ${formatDate(request.created_at)}`,
      ]}
    />
    {children}
  </Item>
);

export default RequestCard;
