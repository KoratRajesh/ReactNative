import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    flex: 1,
    opacity: 0.8,
  },
  matchLocationCard: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.md,
    paddingTop: dimensions[5],
    padding: dimensions[4],
  },
  travelPassIcon: {
    alignSelf: 'center',
    aspectRatio: 1.46,
    height: dimensions[15],
  },
  userPic: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[5],
  },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
