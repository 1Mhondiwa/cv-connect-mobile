import { useState } from 'react';
import { Button, Field, Icon, Row, Stack, Text } from '../../components/ui';
import { PASSWORD_RULES } from './password';

// A new password, typed twice, with its rules. `form` is the value of useForm
// and holds `password` and `confirmPassword`.
const PasswordFields = ({ form, label = 'New password' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const { password = '', confirmPassword = '' } = form.values;
  const shared = { kind: 'password', required: true, secureTextEntry: !isVisible, autoComplete: 'new-password' };
  return (
    <>
      <Field label={label} {...shared} {...form.field('password')} />
      <Stack gap={4}>
        {PASSWORD_RULES.map(([rule, passes]) => (
          <Row key={rule}><Icon name={passes(password) ? 'checkmark-circle' : 'ellipse-outline'} size={16} /><Text variant="small">{rule}</Text></Row>
        ))}
      </Stack>
      <Field label="Type it again" error={confirmPassword && confirmPassword !== password ? 'The passwords are different.' : ''} {...shared} {...form.field('confirmPassword')} />
      <Row><Button variant="quiet" icon={isVisible ? 'eye-off' : 'eye'} onPress={() => setIsVisible(!isVisible)}>{isVisible ? 'Hide password' : 'Show password'}</Button></Row>
    </>
  );
};

export default PasswordFields;
