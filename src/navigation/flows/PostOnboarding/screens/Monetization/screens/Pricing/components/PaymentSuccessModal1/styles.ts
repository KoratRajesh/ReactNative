import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrapper: StyleSheet.absoluteFillObject,
  bottomViewInside: {
    alignItems: 'center',
    backgroundColor: colors.common.white + convertBase100ToHex(6),
    borderRadius: borderRadii.lg,
    gap: dimensions[7],
    overflow: 'hidden',
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[10],
  },
  bottomViewWrap: {
    bottom: 0,
    gap: dimensions[5],
    left: 0,
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[8],
    position: 'absolute',
    right: 0,
  },
  btnWrap: {
    width: '100%',
  },
  centerContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
  infoText: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
  },
  lottie: { aspectRatio: 1, height: dimensions[20] },
  productIcon: { aspectRatio: 1, height: dimensions[25] },
  rays: {
    ...StyleSheet.absoluteFillObject,
    top: -180,
  },
  whiteText: { color: colors.common.white, textAlign: 'center' },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[8],
  },
});

export default styles;
