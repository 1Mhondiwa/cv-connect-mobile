import { Alert, Button, Field } from '../../components/ui';
import api from '../../lib/api';
import { useForm } from '../../lib/useForm';
import { passwordProblem } from './password';
import PasswordFields from './PasswordFields';

const ChangePasswordForm = ({ onChanged }) => {
  const form = useForm({ oldPassword: '', password: '', confirmPassword: '' }, async (values) => {
    const problem = passwordProblem(values);
    if (problem) throw new Error(problem);
    await api.post('/auth/change-password', { oldPassword: values.oldPassword, newPassword: values.password });
    form.reset();
    onChanged();
  });
  return (
    <>
      <Field label="Current password" kind="password" autoComplete="current-password" required {...form.field('oldPassword')} />
      <PasswordFields form={form} />
      <Alert>{form.error}</Alert>
      <Button loading={form.isSaving} onPress={form.submit}>Change password</Button>
    </>
  );
};

export default ChangePasswordForm;
