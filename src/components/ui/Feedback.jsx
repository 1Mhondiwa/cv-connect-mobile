import { ActivityIndicator, View } from 'react-native';
import { errorMessage } from '../../lib/format';
import Button from './Button';
import Icon from './Icon';
import Text from './Text';
import { useStyles, useTheme } from './theme';

const createStyles = (colors) => ({
  state: { alignItems: 'center', gap: 10, paddingVertical: 32, paddingHorizontal: 16 },
  alert: { padding: 14, borderRadius: 10 },
  bad: { backgroundColor: colors.badSoft },
  good: { backgroundColor: colors.goodSoft },
  badText: { color: colors.badInk },
  goodText: { color: colors.goodInk },
});

export const Loading = () => (
  <View style={useStyles(createStyles).state}>
    <ActivityIndicator size="large" color={useTheme().accent} accessibilityLabel="Loading" />
  </View>
);

export const EmptyState = ({ icon = 'file-tray-outline', title, children, action }) => (
  <View style={useStyles(createStyles).state}>
    <Icon name={icon} size={36} />
    <Text variant="strong" center>{title}</Text>
    {children && <Text variant="small" center>{children}</Text>}
    {action}
  </View>
);

export const Alert = ({ tone = 'bad', children }) => {
  const styles = useStyles(createStyles);
  if (!children) return null;
  return <View style={[styles.alert, styles[tone]]} accessibilityRole="alert" accessibilityLiveRegion="polite"><Text style={styles[`${tone}Text`]}>{children}</Text></View>;
};

// Shows a query's loading, error and empty states, and its content once there is any.
export const QueryView = ({ query, select = (data) => data, empty, children }) => {
  if (query.isPending) return <Loading />;
  if (query.isError) {
    return (
      <EmptyState icon="cloud-offline-outline" title="This could not be loaded" action={<Button variant="outline" icon="refresh" loading={query.isFetching} onPress={() => query.refetch()}>Try again</Button>}>
        {errorMessage(query.error, 'Check your connection and try again.')}
      </EmptyState>
    );
  }
  const data = select(query.data);
  if (empty && (!data || data.length === 0)) return empty;
  return children(data);
};
