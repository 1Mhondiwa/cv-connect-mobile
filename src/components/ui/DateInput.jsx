import { useState } from 'react';
import { Platform, Pressable } from 'react-native';
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { formatDate, formatDateTime } from '../../lib/format';
import { toLocalValue } from '../../lib/dates';
import { createInputStyles } from './inputStyles';
import Text from './Text';
import { useStyles, useTheme } from './theme';

// Android asks for the day and the time in two separate windows.
const askAndroid = (mode, value, minimumDate) =>
  new Promise((resolve) => DateTimePickerAndroid.open({
    mode, value, minimumDate, is24Hour: true,
    onChange: (event, date) => resolve(event.type === 'set' ? date : null),
  }));

// `value` is local time as text: 2026-12-24, or 2026-12-24T10:30 with a time.
const DateInput = ({ kind, value, onChange, minimum = new Date(), accessibilityLabel }) => {
  const styles = useStyles(createInputStyles);
  const colors = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const hasTime = kind === 'datetime';
  const current = value ? new Date(hasTime ? value : `${value}T00:00`) : minimum;
  const save = (date) => onChange(toLocalValue(date, hasTime));

  const open = async () => {
    if (Platform.OS === 'ios') {
      if (!value) save(current);
      setIsOpen(!isOpen);
      return;
    }
    const day = await askAndroid('date', current, minimum);
    if (!day) return;
    const moment = hasTime ? await askAndroid('time', day) : day;
    if (moment) save(moment);
  };

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityValue={{ text: value }} onPress={open} style={[styles.input, { justifyContent: 'center' }]}>
        <Text style={!value && { color: colors.inkSoft }}>{value ? (hasTime ? formatDateTime(value) : formatDate(value)) : 'Choose'}</Text>
      </Pressable>
      {isOpen && <DateTimePicker mode={kind} display="spinner" value={current} minimumDate={minimum} onChange={(event, date) => date && save(date)} />}
    </>
  );
};

export default DateInput;
