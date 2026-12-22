import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Field, RatingField, Sheet, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { refresh } from '../../lib/queries';
import { useForm } from '../../lib/useForm';

const RATINGS = [
  ['technical_skills_rating', 'Technical skills'],
  ['communication_rating', 'Communication'],
  ['cultural_fit_rating', 'Working together'],
  ['overall_rating', 'Overall'],
];
const RECOMMENDATIONS = [['hire', 'Yes'], ['maybe', 'Maybe'], ['no_hire', 'No']];

const FeedbackSheet = ({ interview, isCompany, onClose }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const form = useForm({ recommendation: '', strengths: '', areas_for_improvement: '', detailed_feedback: '' }, async (values) => {
    if (!values.overall_rating) throw new Error('Please give an overall rating.');
    if (!values.recommendation) throw new Error('Please answer the question about working together.');
    await api.post('/interview/feedback', { interview_id: interview.interview_id, ...values });
    await refresh(client, '/interview');
    onClose();
    notify('Thank you, your feedback was sent.');
  });
  return (
    <Sheet title="Interview feedback" onClose={onClose}>
      {RATINGS.map(([name, label]) => (
        <RatingField key={name} label={label} required={name === 'overall_rating'} value={form.values[name]} onChange={(value) => form.set(name, value)} />
      ))}
      <Field label={isCompany ? 'Would you hire them?' : 'Would you work with them?'} required options={RECOMMENDATIONS} {...form.field('recommendation')} />
      <Field label="What went well" rows={2} {...form.field('strengths')} />
      <Field label="What could be better" rows={2} {...form.field('areas_for_improvement')} />
      <Field label="Anything else" rows={3} {...form.field('detailed_feedback')} />
      <Alert>{form.error}</Alert>
      <Button loading={form.isSaving} onPress={form.submit}>Send feedback</Button>
    </Sheet>
  );
};

export default FeedbackSheet;
