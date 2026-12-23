import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FONTS, Icon, useTheme } from '../components/ui';
import { useLiveInterviews } from '../features/interviews/useLiveInterviews';
import { useChat } from '../features/messages/ChatContext';
import { useAuth } from '../lib/AuthContext';
import { TABS } from './tabs';

const Tab = createBottomTabNavigator();
const BAR_HEIGHT = 58;

const Tabs = ({ tabs, unread }) => {
  const colors = useTheme();
  const { bottom } = useSafeAreaInsets();
  const options = {
    headerTitleStyle: { fontFamily: FONTS.semibold },
    tabBarActiveTintColor: colors.accentText,
    tabBarInactiveTintColor: colors.inkSoft,
    tabBarLabelStyle: { fontFamily: FONTS.medium, fontSize: 11, lineHeight: 16 },
    tabBarStyle: { height: BAR_HEIGHT + bottom },
  };
  return (
    <Tab.Navigator screenOptions={options}>
      {tabs.map(({ name, icon, component }) => (
        <Tab.Screen
          key={name} name={name} component={component}
          options={{
            tabBarIcon: ({ color, size, focused }) => <Icon name={focused ? icon : `${icon}-outline`} color={color} size={size} />,
            tabBarBadge: name === 'Messages' && unread > 0 ? unread : undefined,
          }}
        />
      ))}
    </Tab.Navigator>
  );
};

const LiveTabs = ({ tabs }) => {
  useLiveInterviews();
  return <Tabs tabs={tabs} unread={useChat().unread} />;
};

// Staff and administrators have no messages or interviews of their own.
export const usesChat = (user) => ['freelancer', 'associate'].includes(user.user_type);

const Dashboard = () => {
  const { user } = useAuth();
  const Bar = usesChat(user) ? LiveTabs : Tabs;
  return <Bar tabs={TABS[user.user_type]} />;
};

export default Dashboard;
