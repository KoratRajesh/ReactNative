import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bgWrapper: {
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
  infoText: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  infoWrap: { gap: dimensions[6] },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    paddingBottom: dimensions[7],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[5],
  },
  rematchIcon: {
    alignSelf: 'center',
    aspectRatio: 1.6,
    height: dimensions[15],
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
