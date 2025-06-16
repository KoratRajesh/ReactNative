import { StyleSheet } from 'react-native';

import { borderRadii, dimensions } from '@foundation';

const BORDER_RADIUS = borderRadii['md'];
const PADDING = dimensions[1];

const styles = StyleSheet.create({
  image: {
    borderRadius: BORDER_RADIUS - PADDING,
    flex: 1,
    overflow: 'hidden',
  },
  imageFallback: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
  },
  imageFallbackWrapper: { ...StyleSheet.absoluteFillObject, borderRadius: 8 },
  thumbnailIcon: {
    aspectRatio: 1,
    height: dimensions[8],
  },
  wrapper: { flex: 1 },
});

export default styles;
