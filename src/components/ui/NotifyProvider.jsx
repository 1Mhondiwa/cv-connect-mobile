import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Alert, Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Text from './Text';
import { FONTS, useStyles } from './theme';

const NotifyContext = createContext(null);

// `notify(message, tone)` shows a short message. `confirm({...})` asks a
// question and resolves to true or false.
export const useNotify = () => useContext(NotifyContext);

const isWeb = Platform.OS === 'web';

const createStyles = (colors) => ({
  list: { position: 'absolute', left: 16, right: 16, gap: 8, alignItems: 'center', pointerEvents: 'none' },
  toast: { maxWidth: 480, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 12, backgroundColor: colors.ink },
  text: { fontFamily: FONTS.medium, fontSize: 14, color: colors.surface },
});

// The phone's own question window, which also shows on top of an open sheet
const confirm = ({ title, message, action, danger }) => {
  if (isWeb) return Promise.resolve(window.confirm(`${title}\n${message}`));
  return new Promise((resolve) => Alert.alert(title, message, [
    { text: 'Back', style: 'cancel', onPress: () => resolve(false) },
    { text: action, style: danger ? 'destructive' : 'default', onPress: () => resolve(true) },
  ], { cancelable: true, onDismiss: () => resolve(false) }));
};

export const NotifyProvider = ({ children }) => {
  const styles = useStyles(createStyles);
  const { top } = useSafeAreaInsets();
  const [messages, setMessages] = useState([]);
  const nextId = useRef(0);

  const notify = useCallback((message, tone = 'good') => {
    // A problem must be seen, even when a sheet covers the screen
    if (tone === 'bad' && !isWeb) {
      Alert.alert('That did not work', message);
      return;
    }
    const id = nextId.current++;
    setMessages((list) => [...list, { id, message }]);
    setTimeout(() => setMessages((list) => list.filter((item) => item.id !== id)), 4000);
  }, []);

  const value = useMemo(() => ({ notify, confirm }), [notify]);

  return (
    <NotifyContext.Provider value={value}>
      {children}
      <View style={[styles.list, { top: top + 12 }]} accessibilityLiveRegion="polite">
        {messages.map(({ id, message }) => <View key={id} style={styles.toast}><Text style={styles.text}>{message}</Text></View>)}
      </View>
    </NotifyContext.Provider>
  );
};
