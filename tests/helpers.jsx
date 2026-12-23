import { NavigationContainer } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NotifyProvider } from '../src/components/ui';
import api from '../src/lib/api';
import { AuthProvider } from '../src/lib/AuthContext';
import { createQueryClient } from '../src/lib/queries';
import { saveSession } from '../src/lib/session';
import RootNavigator from '../src/navigation/RootNavigator';

export const refusal = (status, message) =>
  Object.assign(new Error(message), { isAxiosError: true, response: { status, data: { success: false, message } } });

// Answers API calls from a list such as { 'GET /interview': { interviews: [] } }.
// A function receives the request body; what it throws is the refusal.
export const mockApi = (answers = {}) => {
  const calls = [];
  const reply = (method) => async (path, body) => {
    calls.push({ method, path, body });
    const answer = answers[`${method} ${path}`];
    if (answer === undefined) throw refusal(404, `No answer for ${method} ${path}`);
    return { data: typeof answer === 'function' ? answer(body) : answer };
  };
  jest.spyOn(api, 'get').mockImplementation(async (path) => reply('GET')(path));
  jest.spyOn(api, 'post').mockImplementation(reply('POST'));
  jest.spyOn(api, 'put').mockImplementation(reply('PUT'));
  jest.spyOn(api, 'delete').mockImplementation(async (path) => reply('DELETE')(path));
  return { sent: (method, path) => calls.filter((call) => call.method === method && call.path === path).map((call) => call.body) };
};

export const signInAs = (user) =>
  saveSession({ token: 'test-token', user: { user_id: 1, email: 'person@example.com', has_changed_temp_password: true, ...user } });

const METRICS = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 0, left: 0, right: 0, bottom: 0 } };

// The whole app, from the sign-in kept on the phone
export const renderApp = () =>
  render(
    <SafeAreaProvider initialMetrics={METRICS}>
      <QueryClientProvider client={createQueryClient({ retry: false, gcTime: Infinity })}>
        <AuthProvider>
          <NotifyProvider>
            <NavigationContainer><RootNavigator /></NavigationContainer>
          </NotifyProvider>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );

// Presses, then waits for what the press started
const pressAndSettle = (element) => act(async () => { fireEvent.press(element); });

export const press = async (name) => pressAndSettle(await screen.findByRole('button', { name }));

// A tab is announced as "Messages, tab, 3 of 5"
export const openTab = async (name) => pressAndSettle(await screen.findByLabelText(new RegExp(`^${name}, tab`)));
