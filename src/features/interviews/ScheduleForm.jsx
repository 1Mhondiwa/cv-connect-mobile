import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Field, Text, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { refresh } from '../../lib/queries';
import { requireValues, useForm } from '../../lib/useForm';

const TYPES = [['video', 'Video call'], ['phone', 'Phone'], ['in_person', 'In person']];
const DURATIONS = [30, 45, 60, 90, 120].map((minutes) => [minutes, `${minutes} min`]);

const ScheduleForm = ({ freelancer, request, onSent }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const form = useForm(
    { interview_type: 'video', scheduled_date: '', duration_minutes: 60, location: '', interview_notes: '', invitation_message: '' },
    async (values) => {
      requireValues(values, { scheduled_date: 'Date and time', ...(values.interview_type === 'in_person' && { location: 'Address' }) });
      await api.post('/interview/schedule', {
        ...values,
        // Sent with its time zone, so it means the same moment everywhere
        scheduled_date: new Date(values.scheduled_date).toISOString(),
        request_id: request.request_id,
        freelancer_id: freelancer.freelancer_id,
      });
      await refresh(client, '/interview', '/associate/activity');
      onSent();
      notify(`${freelancer.first_name} has been invited.`);
    }
  );

  return (
    <>
      <Text tone="soft">For: {request.title}</Text>
      <Field label="Type" options={TYPES} {...form.field('interview_type')} />
      <Field label="Length" options={DURATIONS} {...form.field('duration_minutes')} />
      <Field label="Date and time" kind="datetime" required {...form.field('scheduled_date')} />
      {form.values.interview_type === 'in_person' && <Field label="Address" required {...form.field('location')} />}
      <Field label="Message to the freelancer" rows={2} {...form.field('invitation_message')} />
      <Field label="What to prepare" rows={2} {...form.field('interview_notes')} />
      <Alert>{form.error}</Alert>
      <Button icon="calendar" loading={form.isSaving} onPress={form.submit}>Send invitation</Button>
    </>
  );
};

export default ScheduleForm;
