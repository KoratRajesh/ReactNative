import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.75,
  },
  bottomButton: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.md,
    borderWidth: 1.6,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    width: 'auto',
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
  },
  infoView: {
    gap: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    overflow: 'hidden',
  },
  isTheOne: {
    aspectRatio: 222 / 96,
    height: 96,
    marginTop: 22,
  },
  profileImage: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    position: 'absolute',
    top: 60,
    width: dimensions[40],
  },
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
