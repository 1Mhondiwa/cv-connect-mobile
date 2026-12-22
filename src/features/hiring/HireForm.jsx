import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Field, Stack, Text, useNotify } from '../../components/ui';
import { MAX_MEGABYTES, PDF, pickDocument, upload } from '../../lib/files';
import { refresh } from '../../lib/queries';
import { requireValues, useForm } from '../../lib/useForm';

const RATE_TYPES = [['hourly', 'Per hour'], ['daily', 'Per day'], ['monthly', 'Per month'], ['fixed', 'Fixed price']];
const REQUIRED = { project_title: 'Project', agreed_rate: 'Rate', start_date: 'Starts', expected_end_date: 'Ends' };

const HireForm = ({ freelancer, request, onHired }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const form = useForm(
    { project_title: request.title, project_description: request.description, agreed_rate: '', rate_type: 'hourly', start_date: '', expected_end_date: '', contract_pdf: null },
    async (values) => {
      requireValues(values, REQUIRED);
      if (values.expected_end_date < values.start_date) throw new Error('The end date must be after the start date.');
      if (!values.contract_pdf) throw new Error('Please choose the contract.');
      await upload('/hiring/hire', { ...values, request_id: request.request_id, freelancer_id: freelancer.freelancer_id });
      await refresh(client, '/associate/hired-freelancers', '/associate/freelancer-requests', '/associate/activity');
      onHired();
      notify(`${freelancer.first_name} is hired. They can now sign the contract.`);
    }
  );
  const { contract_pdf: contract, start_date: start } = form.values;

  const choose = async () => {
    try {
      const file = await pickDocument(PDF);
      if (file) form.set('contract_pdf', file);
    } catch (error) {
      notify(error.message, 'bad');
    }
  };

  return (
    <>
      <Field label="Project" required {...form.field('project_title')} />
      <Field label="What they will do" rows={3} {...form.field('project_description')} />
      <Field label="Rate (ZAR)" kind="number" required {...form.field('agreed_rate')} />
      <Field label="Paid" options={RATE_TYPES} {...form.field('rate_type')} />
      <Field label="Starts" kind="date" required {...form.field('start_date')} />
      <Field label="Ends" kind="date" required minimum={start ? new Date(`${start}T00:00`) : undefined} {...form.field('expected_end_date')} />
      <Stack gap={6}>
        <Button variant="outline" icon="document-attach-outline" onPress={choose}>{contract ? contract.name : 'Choose the contract'}</Button>
        <Text variant="small">PDF, up to {MAX_MEGABYTES} MB</Text>
      </Stack>
      <Alert>{form.error}</Alert>
      <Button icon="briefcase" loading={form.isSaving} onPress={form.submit}>Hire</Button>
    </>
  );
};

export default HireForm;
