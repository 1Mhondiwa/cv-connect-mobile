import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { FONTS } from '../components/ui';
import { ChatProvider } from '../features/messages/ChatContext';
import { useAuth } from '../lib/AuthContext';
import { needsNewPassword } from '../lib/roles';
import CallScreen from '../screens/CallScreen';
import CompanyApplicationScreen from '../screens/CompanyApplicationScreen';
import ConversationScreen from '../screens/ConversationScreen';
import FeedbackScreen from '../screens/FeedbackScreen';
import FirstPasswordScreen from '../screens/FirstPasswordScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import HiredScreen from '../screens/HiredScreen';
import NewRequestScreen from '../screens/NewRequestScreen';
import RegisterScreen from '../screens/RegisterScreen';
import SignInScreen from '../screens/SignInScreen';
import Dashboard, { usesChat } from './Dashboard';

const Stack = createNativeStackNavigator();
const OPTIONS = { headerTitleStyle: { fontFamily: FONTS.semibold }, headerBackButtonDisplayMode: 'minimal' };

const SignedOut = () => (
  <Stack.Navigator screenOptions={OPTIONS}>
    <Stack.Screen name="SignIn" component={SignInScreen} options={{ headerShown: false, title: 'Sign in' }} />
    <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Join as a freelancer' }} />
    <Stack.Screen name="CompanyApplication" component={CompanyApplicationScreen} options={{ title: 'Join as a company' }} />
    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ title: 'Forgot your password?' }} />
  </Stack.Navigator>
);

const FirstPassword = () => (
  <Stack.Navigator screenOptions={OPTIONS}>
    <Stack.Screen name="FirstPassword" component={FirstPasswordScreen} options={{ title: 'Choose your own password' }} />
  </Stack.Navigator>
);

const SignedIn = () => (
  <Stack.Navigator screenOptions={OPTIONS}>
    <Stack.Screen name="Dashboard" component={Dashboard} options={{ headerShown: false, title: 'CV Connect' }} />
    <Stack.Screen name="Conversation" component={ConversationScreen} options={({ route }) => ({ title: route.params.title })} />
    <Stack.Screen name="Feedback" component={FeedbackScreen} />
    <Stack.Screen name="Hired" component={HiredScreen} />
    <Stack.Screen name="NewRequest" component={NewRequestScreen} options={{ title: 'New request' }} />
    <Stack.Screen name="Call" component={CallScreen} options={{ headerShown: false, presentation: 'fullScreenModal', gestureEnabled: false, title: 'Video interview' }} />
  </Stack.Navigator>
);

const RootNavigator = () => {
  const { user } = useAuth();
  if (!user) return <SignedOut />;
  if (needsNewPassword(user)) return <FirstPassword />;
  return usesChat(user) ? <ChatProvider><SignedIn /></ChatProvider> : <SignedIn />;
};

export default RootNavigator;
