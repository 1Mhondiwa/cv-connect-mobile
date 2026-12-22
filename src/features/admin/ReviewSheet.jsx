import { useQueryClient } from '@tanstack/react-query';
import { Alert, Button, Card, Details, Field, Sheet, useNotify } from '../../components/ui';
import api from '../../lib/api';
import { refresh } from '../../lib/queries';
import { useForm } from '../../lib/useForm';
import { isStrongPassword } from '../account/password';

const APPLICATIONS = '/associate-request/requests';

// Staff approve or decline a company that wants to join.
const ReviewSheet = ({ application, onClose }) => {
  const client = useQueryClient();
  const { notify } = useNotify();
  const form = useForm({ status: 'approved', password: '', review_notes: '' }, async (values) => {
    if (values.status === 'approved' && !isStrongPassword(values.password)) {
      throw new Error('The password needs 8 characters with upper and lower case, a number and a symbol.');
    }
    await api.put(`${APPLICATIONS}/${application.request_id}/review`, values);
    await refresh(client, APPLICATIONS, '/admin/stats');
    onClose();
    notify(values.status === 'approved' ? 'Approved. Their account is ready.' : 'The application was declined.');
  });
  const isApproving = form.values.status === 'approved';

  return (
    <Sheet title={application.company_name || application.contact_person} onClose={onClose}>
      <Card>
        <Details
          items={[
            ['Contact', application.contact_person], ['Email', application.email], ['Phone', application.phone],
            ['Industry', application.industry], ['Website', application.website], ['Why they applied', application.request_reason],
          ]}
        />
      </Card>
      <Field label="Decision" options={[['approved', 'Approve'], ['rejected', 'Decline']]} {...form.field('status')} />
      {isApproving && <Field label="Temporary password" required autoCapitalize="none" autoCorrect={false} autoComplete="off" hint="They must change it when they first sign in." {...form.field('password')} />}
      <Field label="Notes" rows={2} {...form.field('review_notes')} />
      <Alert>{form.error}</Alert>
      <Button variant={isApproving ? 'primary' : 'danger'} loading={form.isSaving} onPress={form.submit}>{isApproving ? 'Approve and create account' : 'Decline'}</Button>
    </Sheet>
  );
};

export default ReviewSheet;
