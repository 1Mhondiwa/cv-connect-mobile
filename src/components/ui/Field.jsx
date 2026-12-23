import { useState } from 'react';
import { TextInput } from 'react-native';
import Choice from './Choice';
import DateInput from './DateInput';
import { Stack } from './Layout';
import Text from './Text';
import { createInputStyles } from './inputStyles';
import { useStyles, useTheme } from './theme';

// What the phone's keyboard and password manager need to know about each kind of input
const KINDS = {
  email: { keyboardType: 'email-address', autoCapitalize: 'none', autoCorrect: false },
  password: { secureTextEntry: true, autoCapitalize: 'none', autoCorrect: false },
  tel: { keyboardType: 'phone-pad' },
  url: { keyboardType: 'url', autoCapitalize: 'none', autoCorrect: false },
  number: { keyboardType: 'decimal-pad' },
};

const TextField = ({ kind, rows, error, disabled, onChange, ...rest }) => {
  const styles = useStyles(createInputStyles);
  const colors = useTheme();
  const [isFocused, setIsFocused] = useState(false);
  return (
    <TextInput
      style={[styles.input, rows && styles.tall, isFocused && styles.focused, error && styles.invalid, disabled && styles.disabled]}
      placeholderTextColor={colors.inkSoft}
      multiline={Boolean(rows)}
      editable={!disabled}
      onChangeText={onChange}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      {...KINDS[kind]}
      {...rest}
    />
  );
};

// A labelled input. `options` makes it a choice, `rows` a tall one, and `kind`
// 'date' or 'datetime' opens the phone's own date picker.
const Field = ({ label, isLabelHidden = false, hint, error, required = false, options, kind, value, ...rest }) => {
  const isDate = kind === 'date' || kind === 'datetime';
  const labels = { accessibilityLabel: label, 'aria-label': label };
  return (
    <Stack gap={6}>
      {!isLabelHidden && <Text variant="label">{label}{required && <Text variant="label" tone="bad"> *</Text>}</Text>}
      {options && <Choice label={label} options={options} value={value} {...rest} />}
      {isDate && <DateInput kind={kind} value={value} {...labels} {...rest} />}
      {!options && !isDate && <TextField kind={kind} error={error} value={String(value ?? '')} {...labels} {...rest} />}
      {Boolean(error || hint) && <Text variant="small" tone={error ? 'bad' : undefined}>{error || hint}</Text>}
    </Stack>
  );
};

export default Field;
