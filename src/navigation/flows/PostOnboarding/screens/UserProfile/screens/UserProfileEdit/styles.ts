import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const YELLOW_COLOR = '#FFF7D9';

const styles = StyleSheet.create({
  earlyUserBadgeWrapper: {
    alignContent: 'center',
    backgroundColor: YELLOW_COLOR,
    borderRadius: dimensions[3],
    gap: dimensions[1],
    marginHorizontal: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
  floatingButton: {
    borderRadius: dimensions[3],
    bottom: dimensions[7],
    height: dimensions[15],
    justifyContent: 'center',
    position: 'absolute',
    right: dimensions[4],
  },
  floatingButtonIcon: {
    aspectRatio: 32 / 23,
    width: dimensions[8],
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    position: 'relative',
  },
  innerWrapper: {
    flex: 1,
    gap: 8,
  },
  titleWrapper: {
    // alignItems: 'center',
    // flexDirection: 'row',
    // gap: dimensions[2],
    flex: 1,
    justifyContent: 'center',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
  },
});

export default styles;
