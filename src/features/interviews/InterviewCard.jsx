import { Avatar, Button, Facts, Item, Row, StatusBadge, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { formatDateTime, humanize } from '../../lib/format';
import { useAction } from '../../lib/useAction';
import { otherPersonIn } from './people';

const isWaiting = ({ status }) => status === 'scheduled' || status === 'accepted';

// One interview, with whatever this person can do about it now
const InterviewCard = ({ interview, userType, onCall, onOpen }) => {
  const { confirm } = useNotify();
  const { run, isBusy } = useAction('/interview');
  const isCompany = userType === 'associate';
  const isVideo = interview.interview_type === 'video';
  const isLive = interview.status === 'in_progress';
  const person = otherPersonIn(interview, isCompany);
  const canReview = interview.status === 'completed' && !interview.feedback?.some((item) => item.evaluator_type === userType);

  const setStatus = (status) => run(() => api.put('/interview/status', { interview_id: interview.interview_id, status }));
  const respond = (response) => run(() => api.post('/interview/respond', { interview_id: interview.interview_id, response }));

  const start = async () => {
    if (await setStatus('in_progress') && isVideo) onCall(interview);
  };
  const cancel = async () => {
    const agreed = await confirm({
      title: isCompany ? 'Cancel this interview?' : 'Decline this interview?',
      message: `${person} will be told.`,
      action: isCompany ? 'Cancel interview' : 'Decline',
      danger: true,
    });
    if (agreed) await (isCompany ? setStatus('cancelled') : respond('declined'));
  };

  return (
    <Item
      title={person}
      subtitle={interview.request_title}
      picture={<Avatar name={person} src={isCompany ? interview.freelancer_photo : undefined} />}
      badge={<StatusBadge status={interview.status} />}
    >
      <Facts items={[formatDateTime(interview.scheduled_date), `${interview.duration_minutes} min`, humanize(interview.interview_type)]} />
      <Row>
        {isLive && isVideo && <Button icon="videocam" onPress={() => onCall(interview)}>Join call</Button>}
        {isCompany && isWaiting(interview) && <Button icon={isVideo ? 'videocam' : 'play'} loading={isBusy} onPress={start}>Start interview</Button>}
        {isCompany && isLive && <Button variant="outline" loading={isBusy} onPress={() => setStatus('completed')}>Finish</Button>}
        {!isCompany && interview.status === 'scheduled' && <Button icon="checkmark" loading={isBusy} onPress={() => respond('accepted')}>Accept</Button>}
        {canReview && <Button icon="star" onPress={() => onOpen('feedback', interview)}>Give feedback</Button>}
        <Button variant="outline" onPress={() => onOpen('details', interview)}>Details</Button>
        {isWaiting(interview) && <Button variant="quiet" disabled={isBusy} onPress={cancel}>{isCompany ? 'Cancel' : 'Decline'}</Button>}
      </Row>
    </Item>
  );
};

export default InterviewCard;
