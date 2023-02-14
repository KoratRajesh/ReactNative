import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  blurView: {
    flex: 1,
    padding: dimensions[0.5],
  },
  thumb: {
    backgroundColor: colors.white,
    borderColor: colors.vampireBlack,
    borderRadius: borderRadii['sm'],
    borderWidth: borderWidths['normal'],
    height: dimensions[6.5],
    width: '100%',
  },
  wrapper: {
    borderRadius: borderRadii['md'],
    overflow: 'hidden',
    position: 'relative',
    width: dimensions[4],
  },
});

export default styles;
