import { fireEvent, screen, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import { mockApi, openTab, press, renderApp, signInAs } from '../helpers';

const request = { request_id: 5, title: 'Checkout', company_name: 'Brightwave', description: 'Rebuild it', required_skills: ['React', 'Node.js'], min_experience: 3, urgency_level: 'normal', status: 'provided', recommendation_count: '1', created_at: '2026-12-01' };
const person = { recommendation_id: 1, freelancer_id: 9, first_name: 'Amara', last_name: 'Okafor', headline: 'Developer', availability_status: 'available', skills: [{ skill_name: 'react' }], years_experience: 8 };
const interview = { interview_id: 4, request_title: 'Checkout', status: 'accepted', interview_type: 'video', duration_minutes: 45, scheduled_date: '2030-01-02T10:00:00Z', freelancer_first_name: 'Amara', freelancer_last_name: 'Okafor', feedback: [] };

describe('a company', () => {
  const start = async (tab, answers) => {
    signInAs({ user_type: 'associate' });
    const api = mockApi({ 'GET /associate/freelancer-requests': { requests: [request] }, 'GET /associate/freelancer-requests/5/recommendations': { recommendations: [person] }, ...answers });
    renderApp();
    await openTab(tab);
    return api;
  };

  it('invites a recommended person, and returns to the list', async () => {
    const { sent } = await start('Requests', { 'POST /associate/freelancer-requests/5/respond': {} });
    await press('See 1 recommendation');
    await press('Interested');
    await waitFor(() => expect(sent('POST', '/associate/freelancer-requests/5/respond')).toEqual([{ freelancer_id: 9, response: 'interested', notes: '' }]));
    await press('Interview');
    await press('Send invitation');
    expect(await screen.findByText('Please fill in: Date and time.')).toBeOnTheScreen();
    await press('Close');
    expect(await screen.findByRole('button', { name: 'Hire' })).toBeOnTheScreen();
  });
  it('needs a contract to hire', async () => {
    const { sent } = await start('Requests');
    await press('See 1 recommendation');
    await press('Hire');
    await press('Hire');
    expect(await screen.findByText('Please fill in: Rate.')).toBeOnTheScreen();
    expect(sent('POST', '/hiring/hire')).toHaveLength(0);
  });
  it('sends a request with its skills as a list', async () => {
    const { sent } = await start('Requests', { 'POST /associate/freelancer-request': {} });
    await press('New request');
    fireEvent.changeText(await screen.findByLabelText('Title'), 'Brand refresh');
    fireEvent.changeText(screen.getByLabelText('What needs to be done'), 'New logo');
    fireEvent.changeText(screen.getByLabelText('Skills'), 'Figma, Branding');
    await press('Send request');
    await waitFor(() => expect(sent('POST', '/associate/freelancer-request')[0]).toMatchObject({ title: 'Brand refresh', min_experience: 0, required_skills: ['Figma', 'Branding'] }));
  });
  it('cancels an interview only after a question', async () => {
    const { sent } = await start('Interviews', { 'GET /interview': { interviews: [interview] }, 'PUT /interview/status': {} });
    const answer = (index) => jest.spyOn(Alert, 'alert').mockImplementationOnce((_title, _message, buttons) => buttons[index].onPress());
    answer(0);
    await press('Cancel');
    expect(sent('PUT', '/interview/status')).toHaveLength(0);
    answer(1);
    await press('Cancel');
    await waitFor(() => expect(sent('PUT', '/interview/status')).toEqual([{ interview_id: 4, status: 'cancelled' }]));
  });
  it('gives feedback once, with an overall rating', async () => {
    const { sent } = await start('Interviews', { 'GET /interview': { interviews: [{ ...interview, status: 'completed' }] }, 'POST /interview/feedback': {} });
    await press('Give feedback');
    await press('Send feedback');
    expect(await screen.findByText('Please give an overall rating.')).toBeOnTheScreen();
    await press('Overall: 5 out of 5');
    fireEvent.press(screen.getByRole('radio', { name: 'Yes' }));
    await press('Send feedback');
    await waitFor(() => expect(sent('POST', '/interview/feedback')[0]).toMatchObject({ interview_id: 4, overall_rating: 5, recommendation: 'hire' }));
  });
});

describe('staff', () => {
  it('recommend the best matches for a request', async () => {
    signInAs({ user_type: 'ecs_employee' });
    const { sent } = mockApi({
      'GET /admin/associate-requests': { requests: [{ ...request, status: 'pending' }] },
      'GET /admin/freelancers': { freelancers: [{ ...person, freelancer_id: 8, first_name: 'Hana', last_name: 'Kim', skills: [] }, person] },
      'POST /admin/associate-requests/5/recommendations': {},
    });
    renderApp();
    await openTab('Requests');
    await press('Recommend people');
    expect(await screen.findByText(/1 of 2 skills match/)).toBeOnTheScreen();
    // Amara matches a skill, so they come first
    fireEvent.press(screen.getAllByRole('button', { name: 'Choose' })[0]);
    await press('Best match');
    await press('Recommend 1 freelancer');
    await waitFor(() => expect(sent('POST', '/admin/associate-requests/5/recommendations')).toEqual([{ freelancer_ids: [9], admin_notes: '', highlighted_freelancers: [9] }]));
  });
  it('approve a company with a strong temporary password', async () => {
    signInAs({ user_type: 'admin' });
    const { sent } = mockApi({
      'GET /associate-request/requests': { requests: [{ request_id: 3, company_name: 'Fjord', contact_person: 'Tomas', email: 't@example.com', status: 'pending', created_at: '2026-12-01' }] },
      'PUT /associate-request/requests/3/review': {},
    });
    renderApp();
    await openTab('Companies');
    await press('Review');
    fireEvent.changeText(screen.getByLabelText('Temporary password'), 'weak');
    await press('Approve and create account');
    expect(await screen.findByText(/The password needs 8 characters/)).toBeOnTheScreen();
    fireEvent.changeText(screen.getByLabelText('Temporary password'), 'Strong1!pass');
    await press('Approve and create account');
    await waitFor(() => expect(sent('PUT', '/associate-request/requests/3/review')).toEqual([{ status: 'approved', password: 'Strong1!pass', review_notes: '' }]));
  });
});
