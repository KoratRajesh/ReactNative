import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  answer: { color: colors.onyxBlue },
  compliment: { marginTop: dimensions[2] },
  promptWrapper: {
    backgroundColor: colors.chillGrey2,
    borderRadius: dimensions[3],
    flexDirection: 'column',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  wrapper: {
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
