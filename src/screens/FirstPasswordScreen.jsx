import { Button, Screen, Text } from '../components/ui';
import ChangePasswordForm from '../features/account/ChangePasswordForm';
import { useAuth } from '../lib/AuthContext';

// A company replaces the temporary password it was given before it can start.
const FirstPasswordScreen = () => {
  const { updateUser, logout } = useAuth();
  return (
    <Screen canRefresh={false}>
      <Text tone="soft">Your current password is the temporary one we sent you.</Text>
      <ChangePasswordForm onChanged={() => updateUser({ has_changed_temp_password: true })} />
      <Button variant="quiet" onPress={logout}>Sign out</Button>
    </Screen>
  );
};

export default FirstPasswordScreen;
