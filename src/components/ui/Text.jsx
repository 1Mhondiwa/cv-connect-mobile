import { Text as NativeText } from 'react-native';
import { FONTS, useStyles } from './theme';

const createStyles = (colors) => ({
  title: { fontFamily: FONTS.semibold, fontSize: 26, lineHeight: 34, color: colors.ink },
  heading: { fontFamily: FONTS.semibold, fontSize: 18, lineHeight: 26, color: colors.ink },
  strong: { fontFamily: FONTS.semibold, fontSize: 15, lineHeight: 22, color: colors.ink },
  body: { fontFamily: FONTS.regular, fontSize: 15, lineHeight: 23, color: colors.ink },
  small: { fontFamily: FONTS.regular, fontSize: 13, lineHeight: 20, color: colors.inkSoft },
  label: { fontFamily: FONTS.medium, fontSize: 14, lineHeight: 20, color: colors.ink },
  soft: { color: colors.inkSoft },
  bad: { color: colors.badInk },
  link: { color: colors.accentText, fontFamily: FONTS.medium },
  center: { textAlign: 'center' },
});

const HEADINGS = ['title', 'heading'];

const Text = ({ variant = 'body', tone, center = false, style, ...rest }) => {
  const styles = useStyles(createStyles);
  return (
    <NativeText
      accessibilityRole={HEADINGS.includes(variant) ? 'header' : undefined}
      style={[styles[variant], tone && styles[tone], center && styles.center, style]}
      {...rest}
    />
  );
};

export default Text;
