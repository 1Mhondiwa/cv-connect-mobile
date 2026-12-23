import { Alert, Button, Field, Screen, Text } from '../components/ui';
import { passwordProblem } from '../features/account/password';
import PasswordFields from '../features/account/PasswordFields';
import api from '../lib/api';
import { requireValues, useForm } from '../lib/useForm';

const REQUIRED = { first_name: 'First name', last_name: 'Last name', email: 'Email', phone: 'Phone' };

const RegisterScreen = ({ navigation }) => {
  const form = useForm({ first_name: '', last_name: '', email: '', phone: '', password: '', confirmPassword: '' }, async (values) => {
    requireValues(values, REQUIRED);
    const problem = passwordProblem(values);
    if (problem) throw new Error(problem);
    const { confirmPassword: _confirm, ...account } = values;
    await api.post('/auth/register', { ...account, email: account.email.trim(), phone: account.phone.replace(/[\s()-]/g, '') });
    navigation.popTo('SignIn', { message: 'Your account is ready. Please sign in.' });
  });
  return (
    <Screen canRefresh={false}>
      <Text tone="soft">It takes a minute. You add your CV next.</Text>
      <Field label="First name" autoComplete="given-name" required {...form.field('first_name')} />
      <Field label="Last name" autoComplete="family-name" required {...form.field('last_name')} />
      <Field label="Email" kind="email" autoComplete="email" required {...form.field('email')} />
      <Field label="Phone" kind="tel" autoComplete="tel" placeholder="+27 82 123 4567" hint="Start with your country code" required {...form.field('phone')} />
      <PasswordFields form={form} label="Password" />
      <Alert>{form.error}</Alert>
      <Button loading={form.isSaving} onPress={form.submit}>Create account</Button>
    </Screen>
  );
};

export default RegisterScreen;
