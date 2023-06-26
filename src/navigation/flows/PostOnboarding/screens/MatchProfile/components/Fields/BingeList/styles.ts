import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const BORDER_RADIUS = borderRadii['md'];
const PADDING = dimensions[1];

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[3] },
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
    flex: 1,
    padding: PADDING,
  },
  tileName: { color: colors.onyx },
  tileWrapper: {
    flex: 1,
    gap: dimensions[2],
  },
  title: { color: colors.vampireBlack },
});

export default styles;
