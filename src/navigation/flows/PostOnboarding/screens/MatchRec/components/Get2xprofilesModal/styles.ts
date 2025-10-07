import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const Tag_Height = dimensions[15];

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.75,
  },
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
  profileImage: { aspectRatio: 3 / 4, width: '100%' },
  twoXTag: {
    alignSelf: 'center',
    aspectRatio: 1.6,
    height: Tag_Height,
    position: 'absolute',
    top: -Tag_Height / 2,
    zIndex: 2,
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[6],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
