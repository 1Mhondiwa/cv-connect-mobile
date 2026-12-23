import { useState } from 'react';
import { Button, Card, Sheet, useNotify } from '../../components/ui';
import { useAuth } from '../../lib/AuthContext';
import ChangePasswordForm from './ChangePasswordForm';

// Changing the password and signing out, the same for every role
const SecurityCards = () => {
  const { logout, user } = useAuth();
  const { notify } = useNotify();
  const [isOpen, setIsOpen] = useState(false);
  const finish = () => {
    setIsOpen(false);
    notify('Your password was changed.');
  };
  return (
    <Card title="Sign-in" subtitle={user.email}>
      <Button variant="outline" icon="lock-closed-outline" onPress={() => setIsOpen(true)}>Change password</Button>
      <Button variant="quiet" icon="log-out-outline" onPress={logout}>Sign out</Button>
      {isOpen && <Sheet title="Change password" onClose={() => setIsOpen(false)}><ChangePasswordForm onChanged={finish} /></Sheet>}
    </Card>
  );
};

export default SecurityCards;
