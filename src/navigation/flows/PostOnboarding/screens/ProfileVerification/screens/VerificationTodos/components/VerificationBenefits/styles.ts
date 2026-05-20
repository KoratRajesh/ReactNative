import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const textColor = '#8B8B8B';
const styles = StyleSheet.create({
  header: { color: colors.common.white, textAlign: 'center' },
  lgbtVerifiedIcon: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: dimensions[20],
  },
  list: { gap: dimensions[5] },
  lottie: { alignSelf: 'center', aspectRatio: 1, width: dimensions[30] },
  text: { color: textColor },
  textButton: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    padding: 4,
  },
  wrapper: {
    gap: dimensions[6],
  },
});

export default styles;
