import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii.full,
    height: dimensions[7],
  },
  percentWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.semantics.cosmicYellowYellow_1,
    borderColor: colors.common.white,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    bottom: 1,
    height: 16,
    left: 0,
    position: 'absolute',
    width: 28,
  },
  timeLeftWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.semantics.cosmicYellowYellow_1,
    borderColor: colors.common.white,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    bottom: 1,
    height: 16,
    left: 8,
    position: 'absolute',
    width: 28,
  },
  wrapper: {
    alignContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
    paddingBottom: 6,
  },
});

export default styles;
