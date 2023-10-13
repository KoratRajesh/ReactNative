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
  quoteImage: {
    height: dimensions[6],
    position: 'absolute',
    right: dimensions[5],
    top: -dimensions[2.5],
    width: dimensions[9],
    zIndex: 2,
  },
  wrapper: {
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
