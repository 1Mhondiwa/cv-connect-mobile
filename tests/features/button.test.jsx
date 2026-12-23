import { render, screen } from '@testing-library/react-native';
import { Button } from '../../src/components/ui';

it('is named by its text or its label, never by its icon', () => {
  render(<><Button icon="add">New request</Button><Button icon="close" label="Close" /></>);
  expect(screen.getByLabelText('New request')).toBeOnTheScreen();
  expect(screen.getByLabelText('Close')).toBeOnTheScreen();
});
