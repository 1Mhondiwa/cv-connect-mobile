import { View } from 'react-native';
import { Fill, Row, Stack } from './Layout';
import Text from './Text';
import { RADIUS, useStyles } from './theme';

const createStyles = (colors) => ({
  card: { gap: 16, padding: 18, borderRadius: RADIUS, borderWidth: 1.5, borderColor: colors.accentLine, backgroundColor: colors.surface },
  item: { gap: 12, padding: 16, borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface },
  featured: { borderWidth: 1.5, borderColor: colors.accent },
});

const Card = ({ title, subtitle, action, children }) => (
  <View style={useStyles(createStyles).card}>
    {title && (
      <Row spread wrap={false}>
        <Fill>
          <Text variant="heading">{title}</Text>
          {subtitle && <Text variant="small">{subtitle}</Text>}
        </Fill>
        {action}
      </Row>
    )}
    {children}
  </View>
);

// One thing in a list, such as an interview or a contract
export const Item = ({ title, subtitle, picture, badge, featured = false, children }) => {
  const styles = useStyles(createStyles);
  return (
    <View style={[styles.item, featured && styles.featured]}>
      <Row gap={12} wrap={false} style={{ alignItems: 'flex-start' }}>
        {picture}
        <Fill>
          <Text variant="strong">{title}</Text>
          {Boolean(subtitle) && <Text variant="small">{subtitle}</Text>}
        </Fill>
        {badge}
      </Row>
      {children && <Stack gap={12}>{children}</Stack>}
    </View>
  );
};

export default Card;
