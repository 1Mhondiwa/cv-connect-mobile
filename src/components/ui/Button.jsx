import { ActivityIndicator, Pressable } from 'react-native';
import Icon from './Icon';
import Text from './Text';
import { FONTS, TOUCH, useStyles, useTheme } from './theme';

const createStyles = (colors) => ({
  button: { minHeight: TOUCH, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 16, borderRadius: 10, borderWidth: 1.5, borderColor: 'transparent' },
  iconOnly: { width: TOUCH, paddingHorizontal: 0 },
  primary: { backgroundColor: colors.accentFill },
  outline: { borderColor: colors.accentLine, backgroundColor: colors.surface },
  quiet: { backgroundColor: colors.muted },
  danger: { backgroundColor: colors.badFill },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.5 },
  text: { fontFamily: FONTS.semibold, fontSize: 14, lineHeight: 20 },
});

const Button = ({ variant = 'primary', icon, loading = false, disabled = false, label, children, onPress, ...rest }) => {
  const styles = useStyles(createStyles);
  const colors = useTheme();
  const color = { primary: '#ffffff', danger: '#ffffff', outline: colors.accentText, quiet: colors.ink }[variant];
  const isOff = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      // Without a name of its own, an iPhone also reads out the icon's character
      accessibilityLabel={label ?? (typeof children === 'string' ? children : undefined)}
      accessibilityState={{ disabled: isOff, busy: loading }}
      disabled={isOff}
      onPress={onPress}
      style={({ pressed }) => [styles.button, styles[variant], !children && styles.iconOnly, pressed && styles.pressed, isOff && styles.disabled]}
      {...rest}
    >
      {loading ? <ActivityIndicator size="small" color={color} /> : icon && <Icon name={icon} size={18} color={color} />}
      {children && <Text style={[styles.text, { color }]}>{children}</Text>}
    </Pressable>
  );
};

export default Button;
