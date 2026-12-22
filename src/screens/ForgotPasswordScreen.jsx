import { Alert, Button, Field, Screen, Text } from '../components/ui';
import api from '../lib/api';
import { requireValues, useForm } from '../lib/useForm';

const ForgotPasswordScreen = ({ navigation }) => {
  const form = useForm({ email: '' }, async (values) => {
    requireValues(values, { email: 'Email' });
    await api.post('/auth/request-reset', { email: values.email.trim() });
    navigation.popTo('SignIn', { message: 'If that address has an account, a link is on its way. It works for one hour.' });
  });
  return (
    <Screen canRefresh={false}>
      <Text tone="soft">We email you a link to choose a new one.</Text>
      <Field label="Email" kind="email" autoComplete="email" required {...form.field('email')} />
      <Alert>{form.error}</Alert>
      <Button loading={form.isSaving} onPress={form.submit}>Send the link</Button>
    </Screen>
  );
};

export default ForgotPasswordScreen;
