import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
} from '@schmoozedating/oasis/foundation';

// Border radius & border width of the container card to compute the inner radius.
const BORDER_WIDTH = borderWidths['normal'];
const RADIUS = borderRadii['lg'] - BORDER_WIDTH;

const styles = StyleSheet.create({
  buttonWrapper: {
    bottom: dimensions[3],
    position: 'absolute',
    right: dimensions[3],
  },
  image: {
    aspectRatio: 1 / 1,
    width: '100%',
  },
  wrapper: {
    borderBottomWidth: BORDER_WIDTH,
    borderColor: colors.vampireBlack,
    borderTopLeftRadius: RADIUS,
    borderTopRightRadius: RADIUS,
    overflow: 'hidden',
    position: 'relative',
  },
});

export default styles;
