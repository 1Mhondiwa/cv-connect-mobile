import { View } from 'react-native';
import { humanize } from '../../lib/format';
import Text from './Text';
import { FONTS, useStyles } from './theme';

const TONES = {
  good: ['active', 'approved', 'verified', 'available', 'accepted', 'hire', 'hired', 'interested', 'completed', 'signed'],
  info: ['scheduled', 'provided', 'reviewed', 'rescheduled'],
  warning: ['pending', 'in_progress', 'maybe', 'busy', 'on_hold', 'high', 'awaiting_signature'],
  bad: ['cancelled', 'rejected', 'declined', 'no_hire', 'not_interested', 'unavailable', 'inactive', 'failed', 'urgent'],
};

const createStyles = (colors) => ({
  badge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 99, backgroundColor: colors.muted },
  text: { fontFamily: FONTS.medium, fontSize: 12, lineHeight: 18, color: colors.inkSoft },
  ...Object.fromEntries(Object.keys(TONES).flatMap((tone) => [
    [tone, { backgroundColor: colors[`${tone}Soft`] }],
    [`${tone}Text`, { color: colors[`${tone}Ink`] }],
  ])),
});

const StatusBadge = ({ status, label }) => {
  const styles = useStyles(createStyles);
  const tone = Object.keys(TONES).find((name) => TONES[name].includes(String(status).toLowerCase()));
  return <View style={[styles.badge, styles[tone]]}><Text style={[styles.text, styles[`${tone}Text`]]}>{label || humanize(status)}</Text></View>;
};

export default StatusBadge;
