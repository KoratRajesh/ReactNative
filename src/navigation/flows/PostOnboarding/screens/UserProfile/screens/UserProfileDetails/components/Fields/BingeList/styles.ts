import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
} from '@schmoozedating/oasis/foundation';

const BORDER_RADIUS = borderRadii['md'];
const PADDING = dimensions[1];

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[4] },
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
  tileName: { color: colors.vampireBlack },
  tileWrapper: {
    flex: 1,
    gap: dimensions[3],
  },
  title: { color: colors.vampireBlack },
  wrapper: { gap: dimensions[7] },
});

export default styles;
