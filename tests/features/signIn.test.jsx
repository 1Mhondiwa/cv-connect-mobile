import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import api from '../../src/lib/api';
import { clearSession, readSession } from '../../src/lib/session';
import { mockApi, refusal, renderApp, signInAs } from '../helpers';

const company = { user_type: 'associate', user_id: 1, email: 'naledi@example.com', has_changed_temp_password: true };

beforeEach(clearSession);

it('signs in, and keeps the sign-in on the phone', async () => {
  const { sent } = mockApi({ 'POST /auth/login': { token: 't', user: company } });
  renderApp();
  fireEvent.changeText(screen.getByLabelText('Email'), ' naledi@example.com ');
  fireEvent.changeText(screen.getByLabelText('Password'), 'secret');
  fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByText('Recent activity')).toBeOnTheScreen();
  expect(sent('POST', '/auth/login')).toEqual([{ email: 'naledi@example.com', password: 'secret' }]);
  expect(readSession()).toEqual(company);
});

it('asks for what is missing, and shows why the server refused', async () => {
  mockApi({ 'POST /auth/login': () => { throw refusal(401, 'Wrong email or password'); } });
  renderApp();
  fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByText('Please fill in: Email.')).toBeOnTheScreen();
  fireEvent.changeText(screen.getByLabelText('Email'), 'a@b.c');
  fireEvent.changeText(screen.getByLabelText('Password'), 'wrong');
  fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByText('Wrong email or password')).toBeOnTheScreen();
});

it('opens the demo as a freelancer', async () => {
  const { sent } = mockApi({ 'POST /auth/demo': { token: 't', user: { ...company, user_type: 'freelancer' } } });
  renderApp();
  fireEvent.press(screen.getByRole('button', { name: 'Try it as a freelancer' }));
  expect(await screen.findByRole('button', { name: 'Feedback from companies' })).toBeOnTheScreen();
  expect(sent('POST', '/auth/demo')).toEqual([{ role: 'freelancer' }]);
});

it('makes a new company choose its own password first', async () => {
  signInAs({ user_type: 'associate', has_changed_temp_password: false });
  const { sent } = mockApi({ 'POST /auth/change-password': {} });
  renderApp();
  fireEvent.changeText(screen.getByLabelText('Current password'), 'Temporary1!');
  fireEvent.changeText(screen.getByLabelText('New password'), 'Better2!pass');
  fireEvent.changeText(screen.getByLabelText('Type it again'), 'Better2!pas');
  fireEvent.press(screen.getByRole('button', { name: 'Change password' }));
  await waitFor(() => expect(screen.getAllByText('The passwords are different.')).toHaveLength(2));
  fireEvent.changeText(screen.getByLabelText('Type it again'), 'Better2!pass');
  fireEvent.press(screen.getByRole('button', { name: 'Change password' }));
  expect(await screen.findByText('Recent activity')).toBeOnTheScreen();
  expect(sent('POST', '/auth/change-password')).toEqual([{ oldPassword: 'Temporary1!', newPassword: 'Better2!pass' }]);
});

it('returns to the sign-in screen when the server ends the session', async () => {
  signInAs({ user_type: 'admin' });
  jest.spyOn(api, 'get').mockImplementation((path) =>
    api.request({ url: path, adapter: async (config) => { throw Object.assign(new Error('over'), { config, response: { status: 401, data: {} } }); } }));
  renderApp();
  expect(await screen.findByRole('button', { name: 'Try it as a company' })).toBeOnTheScreen();
  await waitFor(() => expect(readSession()).toBeNull());
  await act(async () => {});
});
