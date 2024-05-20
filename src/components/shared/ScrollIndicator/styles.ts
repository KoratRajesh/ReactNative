import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  blurView: {
    flex: 1,
    padding: dimensions[0.5],
  },
  thumb: {
    backgroundColor: colors._newColors.common.white,
    borderColor: colors._newColors.typography.vampireBlack,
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
