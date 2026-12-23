import { Pressable, View } from 'react-native';
import Icon from './Icon';
import Text from './Text';
import { FONTS, RADIUS, useStyles } from './theme';

const createStyles = (colors) => ({
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { flexGrow: 1, flexBasis: '45%', gap: 2, padding: 16, borderRadius: RADIUS, borderWidth: 1.5, borderColor: colors.accentLine, backgroundColor: colors.surface },
  value: { fontFamily: FONTS.semibold, fontSize: 28, lineHeight: 38 },
});

// One number and what it means. `onPress` turns the card into a shortcut.
const StatCard = ({ icon, label, value, note, onPress }) => {
  const styles = useStyles(createStyles);
  return (
    <Pressable accessibilityRole={onPress ? 'button' : undefined} accessible accessibilityLabel={[value ?? '–', label, note].filter(Boolean).join(', ')} disabled={!onPress} onPress={onPress} style={styles.card}>
      <Icon name={icon} size={22} />
      <Text style={styles.value}>{value ?? '–'}</Text>
      <Text variant="label">{label}</Text>
      {Boolean(note) && <Text variant="small">{note}</Text>}
    </Pressable>
  );
};

export const StatGrid = ({ children }) => <View style={useStyles(createStyles).grid}>{children}</View>;

export default StatCard;
