import ApplicationsScreen from '../screens/ApplicationsScreen';
import CompanyAccountScreen from '../screens/CompanyAccountScreen';
import CompanyOverviewScreen from '../screens/CompanyOverviewScreen';
import CompanyRequestsScreen from '../screens/CompanyRequestsScreen';
import ContractsScreen from '../screens/ContractsScreen';
import FreelancerOverviewScreen from '../screens/FreelancerOverviewScreen';
import FreelancersScreen from '../screens/FreelancersScreen';
import InterviewsScreen from '../screens/InterviewsScreen';
import MessagesScreen from '../screens/MessagesScreen';
import ProfileScreen from '../screens/ProfileScreen';
import StaffAccountScreen from '../screens/StaffAccountScreen';
import StaffOverviewScreen from '../screens/StaffOverviewScreen';
import StaffRequestsScreen from '../screens/StaffRequestsScreen';

const STAFF = [
  { name: 'Overview', icon: 'grid', component: StaffOverviewScreen },
  { name: 'Requests', icon: 'list', component: StaffRequestsScreen },
  { name: 'Companies', icon: 'file-tray', component: ApplicationsScreen },
  { name: 'Freelancers', icon: 'people', component: FreelancersScreen },
  { name: 'Account', icon: 'settings', component: StaffAccountScreen },
];

// The bar at the bottom, for each role. To add a tab, add a line here.
export const TABS = {
  freelancer: [
    { name: 'Overview', icon: 'grid', component: FreelancerOverviewScreen },
    { name: 'Interviews', icon: 'videocam', component: InterviewsScreen },
    { name: 'Messages', icon: 'chatbubble-ellipses', component: MessagesScreen },
    { name: 'Contracts', icon: 'document-text', component: ContractsScreen },
    { name: 'Profile', icon: 'person', component: ProfileScreen },
  ],
  associate: [
    { name: 'Overview', icon: 'grid', component: CompanyOverviewScreen },
    { name: 'Requests', icon: 'list', component: CompanyRequestsScreen },
    { name: 'Interviews', icon: 'videocam', component: InterviewsScreen },
    { name: 'Messages', icon: 'chatbubble-ellipses', component: MessagesScreen },
    { name: 'Account', icon: 'settings', component: CompanyAccountScreen },
  ],
  ecs_employee: STAFF,
  admin: STAFF,
};
