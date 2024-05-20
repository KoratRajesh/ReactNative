import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const bg_color = 'rgba(0,0,0,0.80)';

const styles = StyleSheet.create({
  image: {
    borderRadius: 12,
    height: '100%',
  },
  item: {
    backgroundColor: colors._newColors.common.transparent,
    borderRadius: 16,
    height: '100%',
    overflow: 'hidden',
  },
  loaderWrapper: {
    left: '40%',
    position: 'absolute',
    top: '40%',
    zIndex: 3,
  },
  lottie: {
    alignSelf: 'center',
    height: dimensions[15],
    width: dimensions[15],
  },
  pressablePlay: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: bg_color,
    borderRadius: borderRadii.full,
    height: dimensions[11],
    justifyContent: 'center',
    left: '40%',
    position: 'absolute',
    top: '40%',
    zIndex: 1,
  },
  replayButton: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: bg_color,
    borderRadius: borderRadii['full'],
    bottom: 4,
    height: dimensions[9],
    justifyContent: 'center',
    left: dimensions[4],
    position: 'absolute',
  },
});

export default styles;
