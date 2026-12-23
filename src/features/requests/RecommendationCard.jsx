import { Avatar, Button, Details, Item, Row, StatusBadge } from '../../components/ui';
import { formatRate, fullName, plural } from '../../lib/format';

// A suggested freelancer, as the company sees them
const RecommendationCard = ({ person, isBusy, onRespond, onMessage, onInterview, onHire }) => {
  const { associate_response: answer } = person;
  return (
    <Item
      title={fullName(person)}
      subtitle={person.headline}
      picture={<Avatar name={fullName(person)} src={person.profile_picture_url} />}
      badge={person.is_highlighted && <StatusBadge status="interested" label="Best match" />}
      featured={person.is_highlighted}
    >
      <Details
        items={[
          ['Availability', <StatusBadge key="availability" status={person.availability_status} />],
          ['Rate', formatRate(person.hourly_rate)],
          ['Finished here', person.completed_jobs?.length > 0 && plural(person.completed_jobs.length, 'project')],
          ['Your answer', answer && <StatusBadge key="answer" status={answer} />],
          ['Why we suggest them', person.admin_notes],
        ]}
      />
      {answer !== 'hired' && (
        <Row>
          <Button icon="briefcase" onPress={() => onHire(person)}>Hire</Button>
          <Button variant="outline" icon="calendar" onPress={() => onInterview(person)}>Interview</Button>
          <Button variant="outline" icon="chatbubble-ellipses" onPress={() => onMessage(person)}>Message</Button>
          {answer !== 'interested' && <Button variant="quiet" disabled={isBusy} onPress={() => onRespond(person, 'interested')}>Interested</Button>}
          {answer !== 'not_interested' && <Button variant="quiet" disabled={isBusy} onPress={() => onRespond(person, 'not_interested')}>Not a fit</Button>}
        </Row>
      )}
    </Item>
  );
};

export default RecommendationCard;
