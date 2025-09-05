import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionView: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 20,
    bottom: dimensions[10],
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  infoIcon: {
    alignSelf: 'flex-start',
    transform: [{ scaleY: -1 }],
  },
  lottie: { aspectRatio: 1, height: dimensions[20] },
  text: {
    textAlign: 'center',
  },
  textGroup: {
    flexDirection: 'column',
    gap: dimensions[3],
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: dimensions[5],
  },
});

export { styles };
