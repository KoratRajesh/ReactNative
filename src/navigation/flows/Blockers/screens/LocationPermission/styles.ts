import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bottomWrapper: {
    bottom: 0,
    gap: dimensions[5],
    left: 0,
    position: 'absolute',
    right: 0,
  },
  buttonWrapper: {
    backgroundColor: colors.common.white,
    minHeight: dimensions[13],
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[4],
  },
  infoText: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  infoWrap: {
    gap: dimensions[3],
  },
  locationIcon: {
    aspectRatio: 1,
    width: dimensions[30],
  },
  subInfoText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[6],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
