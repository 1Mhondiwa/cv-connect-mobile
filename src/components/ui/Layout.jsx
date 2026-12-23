import { Children } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

const TABLET = 768;

// Things below each other
export const Stack = ({ gap = 16, style, ...rest }) => <View style={[{ gap }, style]} {...rest} />;

// Things beside each other. They wrap to a new line when there is no room.
export const Row = ({ gap = 8, spread = false, wrap = true, style, ...rest }) => (
  <View style={[styles.row, { gap }, spread && styles.spread, wrap && styles.wrap, style]} {...rest} />
);

// One column on a phone, two on a tablet
export const Grid = ({ children }) => {
  const isTablet = useWindowDimensions().width >= TABLET;
  if (!isTablet) return <Stack gap={12}>{children}</Stack>;
  return <View style={styles.grid}>{Children.map(children, (child) => child && <View style={styles.half}>{child}</View>)}</View>;
};

// Takes the room that is left, and lets long text inside it wrap
export const Fill = (props) => <View style={styles.fill} {...props} />;

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  spread: { justifyContent: 'space-between' },
  wrap: { flexWrap: 'wrap' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  half: { flexBasis: '48%', flexGrow: 1 },
  fill: { flex: 1, minWidth: 0 },
});
