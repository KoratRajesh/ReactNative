import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  answer: { color: colors.typography.vampireBlack },
  innerWrapper: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    gap: dimensions[2],
    padding: dimensions[4],
    position: 'relative',
  },
  likeThumbIconWrap: { marginLeft: 'auto' },
  prompt: { color: colors.typography.onyx },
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
