import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const baseProfile = {
  aspectRatio: 1,
  borderColor: colors.primary.blueShadesBlue_11,
  borderRadius: borderRadii.full,
  borderWidth: borderWidths.normal,
  height: dimensions[5.5],
  position: 'absolute' as const,
};

const styles = StyleSheet.create({
  borderGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii.full,
  },
  infoWrap: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    padding: dimensions[2],
  },
  oneProfileIcon: {
    ...baseProfile,
    height: dimensions[8],
    marginRight: dimensions[2],
    position: 'relative',
  },
  threeProfileContainer: {
    height: 32,
    marginRight: 4,
    width: 36,
  },
  threeProfileFirst: {
    ...baseProfile,
    alignSelf: 'center',
  },
  threeProfileSecond: {
    ...baseProfile,
    bottom: 0,
    left: 0,
  },
  threeProfileThird: {
    ...baseProfile,
    bottom: 0,
    left: 14,
  },
  twoProfileContainer: {
    height: 32,
    marginRight: 4,
    width: 36,
  },
  twoProfileFirst: {
    ...baseProfile,
    left: 0,
    top: 0,
  },
  twoProfileSecond: {
    ...baseProfile,
    bottom: 0,
    left: 14,
  },
  wrapper: {
    marginHorizontal: dimensions[5],
    padding: 1.2,
  },
});

export default styles;
