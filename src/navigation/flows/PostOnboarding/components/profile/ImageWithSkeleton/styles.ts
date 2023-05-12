import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const BORDER_RADIUS = borderRadii['md'];
const PADDING = dimensions[1];

const styles = StyleSheet.create({
  image: {
    borderRadius: BORDER_RADIUS - PADDING,
    flex: 1,
    overflow: 'hidden',
  },
  imageFallback: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.coolMint3,
  },
  wrapper: { flex: 1 },
});

export default styles;
