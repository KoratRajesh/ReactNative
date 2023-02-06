import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const BORDER_RADIUS = borderRadii['md'];
const PADDING = dimensions[1];

const styles = StyleSheet.create({
  image: {
    aspectRatio: 1 / 1,
    borderRadius: BORDER_RADIUS - PADDING,
    overflow: 'hidden',
  },
  tile: {
    backgroundColor: colors.white,
    borderColor: colors.vampireBlack,
    borderRadius: BORDER_RADIUS,
    borderWidth: borderWidths['normal'],
    padding: PADDING,
  },
  title: { color: colors.vampireBlack },
  wrapper: { marginBottom: dimensions[7] },
});

export default styles;
