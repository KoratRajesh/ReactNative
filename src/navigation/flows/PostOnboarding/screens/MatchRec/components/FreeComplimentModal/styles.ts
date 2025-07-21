import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.75,
  },
  compIcon: { aspectRatio: 1, height: dimensions[4] },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  infoView: {
    bottom: 0,
    gap: dimensions[2],
    left: 0,
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[6],
    position: 'absolute',
    right: 0,
  },
  innerWrapper: {
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.lg,
    overflow: 'hidden',
  },
  overlayGradient: {
    ...StyleSheet.absoluteFillObject,
  },
  popularTagWrap: {
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack + convertBase100ToHex(52),
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[1],
    left: dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
    position: 'absolute',
    top: dimensions[2],
  },
  profileImage: { aspectRatio: 3 / 4, width: '100%' },
  supervibeIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
