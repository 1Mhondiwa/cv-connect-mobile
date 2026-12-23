import { Alert, Button, Field, Screen, Text } from '../components/ui';
import api from '../lib/api';
import { requireValues, useForm } from '../lib/useForm';

const REQUIRED = { company_name: 'Company', industry: 'Industry', contact_person: 'Contact person', email: 'Email', phone: 'Phone' };

const CompanyApplicationScreen = ({ navigation }) => {
  const form = useForm(
    { company_name: '', email: '', industry: '', contact_person: '', phone: '', website: '', address: '', request_reason: '' },
    async (values) => {
      requireValues(values, REQUIRED);
      await api.post('/associate-request/submit', { ...values, email: values.email.trim() });
      navigation.popTo('SignIn', { message: 'Your application was sent. We read every one and reply by email.' });
    }
  );
  return (
    <Screen canRefresh={false}>
      <Text tone="soft">Tell us who you are. Once we approve your company you can ask for freelancers.</Text>
      <Field label="Company" autoComplete="organization" required {...form.field('company_name')} />
      <Field label="Industry" required {...form.field('industry')} />
      <Field label="Contact person" autoComplete="name" required {...form.field('contact_person')} />
      <Field label="Email" kind="email" autoComplete="email" required {...form.field('email')} />
      <Field label="Phone" kind="tel" autoComplete="tel" required {...form.field('phone')} />
      <Field label="Website" kind="url" placeholder="https://" {...form.field('website')} />
      <Field label="Address" autoComplete="street-address" {...form.field('address')} />
      <Field label="Who are you looking for?" rows={4} {...form.field('request_reason')} />
      <Alert>{form.error}</Alert>
      <Button icon="send" loading={form.isSaving} onPress={form.submit}>Send application</Button>
    </Screen>
  );
};

export default CompanyApplicationScreen;
