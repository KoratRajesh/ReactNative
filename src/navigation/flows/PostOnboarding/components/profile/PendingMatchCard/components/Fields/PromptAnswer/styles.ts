import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const BACKGROUND_COLOR = '#D9EEFB';

const styles = StyleSheet.create({
  answer: { color: colors.vampireBlack },
  innerWrapper: {
    backgroundColor: BACKGROUND_COLOR,
    borderRadius: borderRadii['sm'],
    gap: dimensions[2],
    padding: dimensions[4],
    position: 'relative',
  },
  prompt: { color: colors.onyx },
  quoteImage: {
    height: dimensions[6],
    position: 'absolute',
    resizeMode: 'contain',
    right: dimensions[2],
    top: -dimensions[3],
    width: dimensions[8],
  },
});

export default styles;
