import { View } from 'react-native';
import { Row, Stack } from './Layout';
import Text from './Text';
import { FONTS, useStyles } from './theme';

const createStyles = (colors) => ({
  tag: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, backgroundColor: colors.accentSoft },
  tagText: { fontFamily: FONTS.medium, fontSize: 12, lineHeight: 18, color: colors.accentInk },
});

const isText = (value) => ['string', 'number'].includes(typeof value);

// Label and value pairs; empty values are left out.
export const Details = ({ items }) => (
  <Stack gap={12}>
    {items.filter(([, value]) => value || value === 0).map(([label, value]) => (
      <View key={label}>
        <Text variant="small">{label}</Text>
        {isText(value) ? <Text>{value}</Text> : <Row>{value}</Row>}
      </View>
    ))}
  </Stack>
);

export const Tags = ({ items = [] }) => {
  const styles = useStyles(createStyles);
  if (items.length === 0) return null;
  return <Row gap={6}>{items.map((item) => <View key={item} style={styles.tag}><Text style={styles.tagText}>{item}</Text></View>)}</Row>;
};

// Short facts on one line. Empty ones are left out.
export const Facts = ({ items }) => <Text variant="small">{items.filter(Boolean).join('  ·  ')}</Text>;
