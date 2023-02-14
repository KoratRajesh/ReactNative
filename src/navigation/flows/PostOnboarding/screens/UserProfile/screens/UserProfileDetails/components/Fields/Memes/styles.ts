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
  coverImage: {
    bottom: PADDING,
    left: PADDING,
    position: 'absolute',
    right: PADDING,
    top: PADDING,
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
  wrapper: { gap: dimensions[7] },
});

export default styles;
