import { Pressable, View } from 'react-native';
import Icon from './Icon';
import { Row, Stack } from './Layout';
import Text from './Text';
import { useTheme } from './theme';

const STARS = [1, 2, 3, 4, 5];
const iconFor = (star, value) => (value >= star ? 'star' : value >= star - 0.5 ? 'star-half' : 'star-outline');

export const Rating = ({ value, label }) => {
  const color = useTheme().accent;
  if (!value) return null;
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`${label}: ${value} out of 5`}>
      <Row gap={2}>{STARS.map((star) => <Icon key={star} name={iconFor(star, value)} size={16} color={color} />)}</Row>
    </View>
  );
};

export const RatingField = ({ label, value, onChange, required }) => {
  const color = useTheme().accent;
  return (
    <Stack gap={2}>
      <Text variant="label">{label}{required && <Text tone="bad"> *</Text>}</Text>
      <Row gap={0}>
        {STARS.map((star) => (
          <Pressable key={star} accessibilityRole="button" accessibilityLabel={`${label}: ${star} out of 5`} accessibilityState={{ selected: value === star }} hitSlop={4} onPress={() => onChange(star)} style={{ padding: 7 }}>
            <Icon name={iconFor(star, value)} size={26} color={color} />
          </Pressable>
        ))}
      </Row>
    </Stack>
  );
};
