import { colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const SHADOW_COLOR = '#82a6bf';

const styles = StyleSheet.create({
  doodle: {
    bottom: 10,
    left: 0,
    opacity: 0.04,
    position: 'absolute',
    right: 0,
    top: 0,
    width: '100%',
  },
  handle: {
    backgroundColor: colors.primary.blueShadesBlue_9,
    height: dimensions[1.5],
    marginTop: dimensions[2],
    width: dimensions[15],
  },
  headerInsideWrapper: {
    paddingBottom: dimensions[3],
    paddingLeft: dimensions[5],
    paddingRight: dimensions[3],
  },
  headerWrapper: {
    backgroundColor: colors.background.arcticBlue,
    elevation: 4,
    shadowColor: SHADOW_COLOR,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.32,
    shadowRadius: 8,
  },
  keyboardFrame: {
    gap: dimensions[0],
  },
  moreButton: {
    transform: [{ rotate: '-90deg' }],
  },
  timeHrInfo: { color: colors.typography.vampireBlack, textAlign: 'center' },
  timeInfo: { color: colors.typography.onyx },
  timeLeftInfo: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
  wrapper: {
    flex: 1,
    // gap: dimensions[2],
  },
});

export default styles;
