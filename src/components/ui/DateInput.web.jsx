import { createElement } from 'react';
import { StyleSheet } from 'react-native';
import { toLocalValue } from '../../lib/dates';
import { createInputStyles } from './inputStyles';
import { useStyles } from './theme';

// The browser preview uses the browser's own date input.
const DateInput = ({ kind, value, onChange, minimum = new Date(), accessibilityLabel }) => {
  const { input } = useStyles(createInputStyles);
  const hasTime = kind === 'datetime';
  return createElement('input', {
    type: hasTime ? 'datetime-local' : 'date',
    'aria-label': accessibilityLabel,
    value,
    min: toLocalValue(minimum, hasTime),
    onChange: (event) => onChange(event.target.value),
    style: { ...StyleSheet.flatten(input), padding: '10px 14px', borderStyle: 'solid', boxSizing: 'border-box', width: '100%', colorScheme: 'light dark' },
  });
};

export default DateInput;
