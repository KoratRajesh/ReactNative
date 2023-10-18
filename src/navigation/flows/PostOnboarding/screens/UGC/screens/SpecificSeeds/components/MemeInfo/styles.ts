import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  memeImage: {
    borderColor: colors.chillGrey2,
    borderRadius: 4,
    borderWidth: 1.6,
    height: 52,
    width: 52,
  },
  textGroup: { flexDirection: 'column', gap: 2 },
  wrapper: { alignItems: 'center', flexDirection: 'row', gap: 12 },
});

export default styles;
