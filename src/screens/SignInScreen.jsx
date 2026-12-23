import { Image } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Alert, Button, Card, Field, Row, Screen, Stack, Text } from '../components/ui';
import DemoButtons from '../features/account/DemoButtons';
import { useAuth } from '../lib/AuthContext';
import { requireValues, useForm } from '../lib/useForm';

const SignInScreen = ({ navigation, route }) => {
  const { login } = useAuth();
  const { top } = useSafeAreaInsets();
  const form = useForm({ email: '', password: '' }, async (values) => {
    requireValues(values, { email: 'Email', password: 'Password' });
    await login(values.email.trim(), values.password);
  });
  return (
    <Screen canRefresh={false}>
      <Row gap={12} style={{ marginTop: top + 16 }}>
        <Image source={require('../../assets/images/icon.png')} style={{ width: 48, height: 48, borderRadius: 12 }} accessible={false} />
        <Text variant="title">CV Connect</Text>
      </Row>
      <Text tone="soft">From CV to contract, in one place.</Text>
      <Alert tone="good">{route.params?.message}</Alert>
      <Card title="Sign in">
        <Field label="Email" kind="email" autoComplete="email" {...form.field('email')} />
        <Field label="Password" kind="password" autoComplete="current-password" onSubmitEditing={form.submit} {...form.field('password')} />
        <Alert>{form.error}</Alert>
        <Button loading={form.isSaving} onPress={form.submit}>Sign in</Button>
        <Button variant="quiet" onPress={() => navigation.navigate('ForgotPassword')}>Forgot your password?</Button>
      </Card>
      <Card title="Look around first" subtitle="No account needed. Everyone in the demo is invented."><DemoButtons /></Card>
      <Stack gap={8}>
        <Text variant="small" center>New here?</Text>
        <Button variant="outline" onPress={() => navigation.navigate('Register')}>Join as a freelancer</Button>
        <Button variant="outline" onPress={() => navigation.navigate('CompanyApplication')}>Join as a company</Button>
      </Stack>
    </Screen>
  );
};

export default SignInScreen;
