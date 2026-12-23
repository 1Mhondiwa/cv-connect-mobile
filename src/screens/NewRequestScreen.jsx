import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Field, Screen, Text, useNotify } from '../components/ui';
import api from '../lib/api';
import { splitList } from '../lib/format';
import { refresh } from '../lib/queries';
import { requireValues, useForm } from '../lib/useForm';

const BUDGETS = ['Under R15,000', 'R15,000 - R75,000', 'R75,000 - R150,000', 'R150,000 - R375,000', 'R375,000+'];
const URGENCY = [['low', 'Flexible'], ['normal', 'Normal'], ['high', 'Soon'], ['urgent', 'As soon as possible']];

const NewRequestScreen = ({ navigation }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const form = useForm(
    { title: '', description: '', skills: '', min_experience: '', preferred_location: '', budget_range: '', urgency_level: 'normal' },
    async (values) => {
      requireValues(values, { title: 'Title', description: 'What needs to be done', skills: 'Skills' });
      const { skills, ...request } = values;
      await api.post('/associate/freelancer-request', { ...request, min_experience: Number(request.min_experience) || 0, required_skills: splitList(skills) });
      await refresh(client, '/associate/freelancer-requests', '/associate/activity');
      navigation.goBack();
      notify('Your request was sent. We will recommend people for it.');
    }
  );
  return (
    <Screen canRefresh={false}>
      <Text tone="soft">Our team reads every request and recommends freelancers for it.</Text>
      <Field label="Title" placeholder="For example: Rebuild our online shop" required {...form.field('title')} />
      <Field label="What needs to be done" rows={4} required {...form.field('description')} />
      <Field label="Skills" placeholder="React, Node.js" hint="Separate skills with commas" required {...form.field('skills')} />
      <Field label="Years of experience" kind="number" {...form.field('min_experience')} />
      <Field label="Location" placeholder="Remote" {...form.field('preferred_location')} />
      <Field label="Budget" options={[['', 'Not decided'], ...BUDGETS]} {...form.field('budget_range')} />
      <Field label="When" options={URGENCY} {...form.field('urgency_level')} />
      <Alert>{form.error}</Alert>
      <Button icon="send" loading={form.isSaving} onPress={form.submit}>Send request</Button>
    </Screen>
  );
};

export default NewRequestScreen;
