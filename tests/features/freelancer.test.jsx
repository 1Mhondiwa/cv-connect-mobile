import { act, fireEvent, screen, waitFor } from '@testing-library/react-native';
import * as DocumentPicker from 'expo-document-picker';
import { Alert } from 'react-native';
import { live } from 'socket.io-client';
import { mockApi, openTab, renderApp, signInAs } from '../helpers';

const message = (id, content, sender = 2) => ({ message_id: id, conversation_id: 7, sender_id: sender, content, sent_at: '2026-12-01T10:00:00Z' });
const interview = { interview_id: 4, request_title: 'Checkout', status: 'scheduled', interview_type: 'video', duration_minutes: 45, scheduled_date: '2030-01-02T10:00:00Z', associate_company: 'Acme', feedback: [] };
const profile = { first_name: 'Amara', last_name: 'Okafor', availability_status: 'available', skills: [{ freelancer_skill_id: 3, skill_name: 'React', proficiency_level: 'Expert', years_experience: 8 }], updated_at: '1' };

const agree = () => jest.spyOn(Alert, 'alert').mockImplementation((_title, _message, buttons) => buttons.at(-1).onPress());

beforeEach(() => signInAs({ user_type: 'freelancer', first_name: 'Amara', last_name: 'Okafor' }));

describe('messages', () => {
  const start = async () => {
    const conversation = { conversation_id: 7, associate_name: 'Naledi Khumalo', associate_company: 'Brightwave', last_message: 'Hi', unread_count: 1 };
    const api = mockApi({
      'GET /message/conversations': () => ({ conversations: [{ ...conversation }] }),
      'GET /message/conversations/7/messages': { messages: [message(1, 'Hello Amara')] },
      'POST /message/conversations/7/messages': ({ content }) => ({ data: message(2, content, 1) }),
      'PUT /message/conversations/7/read': () => { conversation.unread_count = 0; return {}; },
      'DELETE /message/messages/2': {},
    });
    renderApp();
    await openTab('Messages');
    fireEvent.press(await screen.findByText('Naledi Khumalo'));
    await screen.findByText('Hello Amara');
    return api;
  };

  it('marks a conversation as read once it is open', async () => {
    const { sent } = await start();
    await waitFor(() => expect(sent('PUT', '/message/conversations/7/read')).toHaveLength(1));
  });
  it('sends a message, shows it once, and deletes it after a question', async () => {
    const { sent } = await start();
    fireEvent.changeText(screen.getByLabelText('Message'), 'On my way');
    expect(live.sent).toContainEqual(['typing', { conversation_id: 7, typing: true }]);
    fireEvent.press(screen.getByRole('button', { name: 'Send' }));
    await screen.findByText('On my way');
    // The server also announces it over the live connection
    await act(async () => live.receive('receive_message', message(2, 'On my way', 1)));
    expect(screen.getAllByText('On my way')).toHaveLength(1);
    const question = agree();
    fireEvent(screen.getByText('On my way'), 'longPress');
    await waitFor(() => expect(screen.queryByText('On my way')).toBeNull());
    expect(question).toHaveBeenCalledTimes(1);
    expect(sent('DELETE', '/message/messages/2')).toHaveLength(1);
  });
  it('shows typing, then the message that arrives', async () => {
    await start();
    await act(async () => live.receive('user_typing', { conversation_id: 7, typing: true }));
    expect(screen.getByText(/is typing/)).toBeOnTheScreen();
    await act(async () => live.receive('receive_message', message(3, 'See you soon')));
    expect(screen.getByText('See you soon')).toBeOnTheScreen();
    expect(screen.queryByText(/is typing/)).toBeNull();
  });
});

describe('interviews', () => {
  it('accepts an invitation, then offers to join as soon as the company starts', async () => {
    const item = { ...interview };
    const { sent } = mockApi({ 'GET /interview': () => ({ interviews: [{ ...item }] }), 'POST /interview/respond': () => { item.status = 'accepted'; return {}; } });
    renderApp();
    await openTab('Interviews');
    fireEvent.press(await screen.findByRole('button', { name: 'Accept' }));
    await screen.findByText('Accepted');
    expect(sent('POST', '/interview/respond')).toEqual([{ interview_id: 4, response: 'accepted' }]);
    expect(screen.queryByRole('button', { name: 'Join call' })).toBeNull();
    item.status = 'in_progress';
    await act(async () => live.receive('interview_updated', {}));
    expect(await screen.findByRole('button', { name: 'Join call' })).toBeOnTheScreen();
  });
});

describe('profile', () => {
  const start = async (answers) => {
    const api = mockApi({ 'GET /freelancer/profile': { profile }, ...answers });
    renderApp();
    await openTab('Profile');
    await screen.findByText('Skills');
    return api;
  };

  it('uploads a CV', async () => {
    jest.spyOn(DocumentPicker, 'getDocumentAsync').mockResolvedValue({ canceled: false, assets: [{ uri: 'file:///cv.pdf', name: 'cv.pdf', mimeType: 'application/pdf', size: 10 }] });
    const { sent } = await start({ 'POST /freelancer/cv/upload': {} });
    fireEvent.press(screen.getByRole('button', { name: 'Upload your CV' }));
    await waitFor(() => expect(sent('POST', '/freelancer/cv/upload')).toHaveLength(1));
  });
  it('edits a skill, whose name cannot change', async () => {
    const { sent } = await start({ 'PUT /freelancer/skills/3': {} });
    fireEvent.press(screen.getByRole('button', { name: 'Edit React' }));
    expect(screen.getByLabelText('Skill')).toBeDisabled();
    fireEvent.changeText(screen.getByLabelText('Years'), '9');
    fireEvent.press(screen.getAllByRole('button', { name: 'Save' }).at(0));
    await waitFor(() => expect(sent('PUT', '/freelancer/skills/3')).toEqual([{ skill_name: 'React', proficiency_level: 'Expert', years_experience: '9' }]));
  });
  it('explains a failure and offers to try again', async () => {
    mockApi();
    renderApp();
    await openTab('Contracts');
    expect(await screen.findByText('This could not be loaded')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeOnTheScreen();
  });
});
