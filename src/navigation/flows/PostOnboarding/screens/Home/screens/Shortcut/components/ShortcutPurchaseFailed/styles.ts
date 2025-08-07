import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.75,
  },
  closeButton: {
    alignSelf: 'flex-end',
    position: 'absolute',
    right: 16,
    top: 16,
  },
  infoText: {
    color: colors.greenShades.gShadesGreen_3,
  },
  infoWrap: { gap: 24 },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[6],
    paddingBottom: dimensions[7],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[5],
  },
  lottie: { alignSelf: 'center', aspectRatio: 1, height: dimensions[20] },
  shortcutIcon: {
    alignSelf: 'center',
    aspectRatio: 1.6,
    height: dimensions[20],
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
