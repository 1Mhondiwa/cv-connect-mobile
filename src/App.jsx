import { useEffect } from 'react';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Poppins_400Regular } from '@expo-google-fonts/poppins/400Regular';
import { Poppins_500Medium } from '@expo-google-fonts/poppins/500Medium';
import { Poppins_600SemiBold } from '@expo-google-fonts/poppins/600SemiBold';
import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { QueryClientProvider } from '@tanstack/react-query';
import { useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NotifyProvider, useTheme } from './components/ui';
import { AuthProvider } from './lib/AuthContext';
import { queryClient } from './lib/queries';
import RootNavigator from './navigation/RootNavigator';

SplashScreen.preventAutoHideAsync();

const App = () => {
  const colors = useTheme();
  const base = useColorScheme() === 'dark' ? DarkTheme : DefaultTheme;
  const [isLoaded, fontError] = useFonts({ Poppins_400Regular, Poppins_500Medium, Poppins_600SemiBold });
  // Without its own font the app still works, in the phone's font.
  const isReady = isLoaded || Boolean(fontError);

  useEffect(() => {
    if (isReady) SplashScreen.hideAsync();
  }, [isReady]);
  if (!isReady) return null;

  const theme = { ...base, colors: { ...base.colors, primary: colors.accentText, background: colors.page, card: colors.surface, text: colors.ink, border: colors.line, notification: colors.badFill } };
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <NotifyProvider>
            <NavigationContainer theme={theme}><RootNavigator /></NavigationContainer>
          </NotifyProvider>
        </AuthProvider>
      </QueryClientProvider>
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
};

export default App;
