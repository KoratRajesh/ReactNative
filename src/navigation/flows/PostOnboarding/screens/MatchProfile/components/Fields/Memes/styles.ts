import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const BORDER_RADIUS = borderRadii['md'];
const PADDING = dimensions[1];

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[3] },
  coverImage: {
    bottom: PADDING,
    left: PADDING,
    position: 'absolute',
    right: PADDING,
    top: PADDING,
  },
  iceBreakerWrapper: {
    bottom: dimensions[2],
    position: 'absolute',
    right: dimensions[2],
  },
  image: {
    borderRadius: BORDER_RADIUS - PADDING,
    flex: 1,
    overflow: 'hidden',
  },
  tile: {
    backgroundColor: colors.white,
    borderColor: colors.vampireBlack,
    borderRadius: BORDER_RADIUS,
    borderWidth: borderWidths['normal'],
    height: '100%',
    padding: PADDING,
    position: 'relative',
  },
  title: { color: colors.vampireBlack },
});

export default styles;
