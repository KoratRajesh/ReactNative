import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  complimentIcon: {
    height: dimensions[6],
    width: dimensions[5],
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii['full'],
    height: dimensions[30],
  },
  infoWrap: {
    gap: dimensions[3],
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  subTitle: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  title: {
    textAlign: 'center',
  },
  undoIcon: {
    alignSelf: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.full,
    padding: dimensions[4],
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
