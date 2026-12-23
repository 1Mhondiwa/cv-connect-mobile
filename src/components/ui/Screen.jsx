import { useState } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView, View } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useStyles, useTheme } from './theme';

const createStyles = (colors) => ({
  screen: { flex: 1, backgroundColor: colors.page },
  content: { flexGrow: 1, width: '100%', maxWidth: 960, alignSelf: 'center', gap: 16, padding: 16, paddingBottom: 32 },
});

export const KeyboardSpace = (props) => <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} {...props} />;

// A page that scrolls. Pulling it down fetches everything on it again.
const Screen = ({ canRefresh = true, children }) => {
  const styles = useStyles(createStyles);
  const colors = useTheme();
  const client = useQueryClient();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const refresh = async () => {
    setIsRefreshing(true);
    await client.refetchQueries({ type: 'active' });
    setIsRefreshing(false);
  };

  return (
    <KeyboardSpace style={styles.screen}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        refreshControl={canRefresh ? <RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={colors.accent} colors={[colors.accent]} /> : undefined}
      >
        <View style={styles.content}>{children}</View>
      </ScrollView>
    </KeyboardSpace>
  );
};

export default Screen;
