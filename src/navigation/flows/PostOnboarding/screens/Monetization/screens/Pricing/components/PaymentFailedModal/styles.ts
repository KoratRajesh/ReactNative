import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  closeButton: {
    alignSelf: 'flex-end',
    position: 'absolute',
    right: 16,
    top: 16,
  },
  infoIcon: {
    alignSelf: 'flex-start',
    transform: [{ scaleY: -1 }],
  },
  infoWrap: { alignItems: 'center', gap: dimensions[6] },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    paddingBottom: dimensions[7],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[5],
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
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export { styles };
