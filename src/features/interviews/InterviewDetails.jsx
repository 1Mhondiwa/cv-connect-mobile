import { Card, Details, Rating, Sheet, StatusBadge } from '../../components/ui';
import { formatDateTime, humanize } from '../../lib/format';

const InterviewDetails = ({ interview, onClose }) => (
  <Sheet title={interview.request_title} onClose={onClose}>
    <Card>
      <Details
        items={[
          ['Status', <StatusBadge key="status" status={interview.status} />],
          ['When', formatDateTime(interview.scheduled_date)],
          ['Type', humanize(interview.interview_type)],
          ['Length', `${interview.duration_minutes} minutes`],
          ['Where', interview.location],
          ['Prepare', interview.interview_notes],
          ['Project', interview.request_description],
        ]}
      />
    </Card>
    {interview.feedback?.map((feedback) => (
      <Card key={feedback.evaluator_type} title={feedback.evaluator_type === 'associate' ? 'From the company' : 'From the freelancer'} action={<Rating value={feedback.overall_rating} label="Overall" />}>
        <Details items={[['Went well', feedback.strengths], ['Could be better', feedback.areas_for_improvement], ['Comments', feedback.detailed_feedback]]} />
      </Card>
    ))}
  </Sheet>
);

export default InterviewDetails;
