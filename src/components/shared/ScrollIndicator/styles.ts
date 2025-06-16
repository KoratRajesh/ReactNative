import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';
const bg_color = 'rgba(0,0,0,0.7)';
const styles = StyleSheet.create({
  blurView: {
    backgroundColor: bg_color,
    flex: 1,
    padding: dimensions[0.5],
  },
  thumb: {
    backgroundColor: colors.common.white,
    borderColor: colors.typography.vampireBlack,
    borderRadius: borderRadii['sm'],
    height: dimensions[6.5],
    width: '100%',
  },
  wrapper: {
    borderRadius: borderRadii['md'],
    overflow: 'hidden',
    position: 'relative',
    width: dimensions[3],
  },
});

export default styles;
