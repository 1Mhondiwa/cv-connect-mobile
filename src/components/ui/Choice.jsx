import { Pressable, View } from 'react-native';
import { Row } from './Layout';
import Text from './Text';
import { FONTS, useStyles } from './theme';

const createStyles = (colors) => ({
  option: { minHeight: 40, justifyContent: 'center', paddingHorizontal: 14, borderRadius: 99, borderWidth: 1, borderColor: colors.input, backgroundColor: colors.surface },
  chosen: { borderColor: colors.accentFill, backgroundColor: colors.accentFill },
  text: { fontFamily: FONTS.medium, fontSize: 13, lineHeight: 20, color: colors.ink },
  chosenText: { color: '#ffffff' },
});

// One answer out of a few, all visible at once. An option is a value, or [value, text].
const Choice = ({ label, options, value, onChange }) => {
  const styles = useStyles(createStyles);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Row>
        {options.map((option) => {
          const [key, text] = Array.isArray(option) ? option : [option, option];
          const isChosen = key === value;
          return (
            <Pressable key={key} accessibilityRole="radio" accessibilityState={{ checked: isChosen }} aria-checked={isChosen} onPress={() => onChange(key)} style={[styles.option, isChosen && styles.chosen]}>
              <Text style={[styles.text, isChosen && styles.chosenText]}>{text}</Text>
            </Pressable>
          );
        })}
      </Row>
    </View>
  );
};

export default Choice;
