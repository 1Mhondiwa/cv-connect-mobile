import { FONTS, TOUCH } from './theme';

export const createInputStyles = (colors) => ({
  input: { minHeight: TOUCH + 4, paddingHorizontal: 14, paddingVertical: 10, borderRadius: 10, borderWidth: 1, borderColor: colors.input, backgroundColor: colors.surface, color: colors.ink, fontFamily: FONTS.regular, fontSize: 16 },
  tall: { minHeight: 108, textAlignVertical: 'top' },
  focused: { borderColor: colors.accent },
  invalid: { borderColor: colors.badInk },
  disabled: { opacity: 0.6 },
});
