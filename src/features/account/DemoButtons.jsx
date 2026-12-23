import { useState } from 'react';
import { Alert, Button } from '../../components/ui';
import { useAuth } from '../../lib/AuthContext';
import { errorMessage } from '../../lib/format';

const DEMOS = [['associate', 'business-outline', 'Try it as a company'], ['freelancer', 'person-outline', 'Try it as a freelancer']];

const DemoButtons = () => {
  const { loginAsDemo } = useAuth();
  const [opening, setOpening] = useState(null);
  const [error, setError] = useState('');

  const open = async (role) => {
    setOpening(role);
    setError('');
    try {
      await loginAsDemo(role);
    } catch (failure) {
      setError(errorMessage(failure, 'The demo could not be opened. Please try again.'));
      setOpening(null);
    }
  };
  return (
    <>
      {DEMOS.map(([role, icon, label]) => (
        <Button key={role} variant="outline" icon={icon} loading={opening === role} disabled={opening !== null} onPress={() => open(role)}>{label}</Button>
      ))}
      <Alert>{error}</Alert>
    </>
  );
};

export default DemoButtons;
