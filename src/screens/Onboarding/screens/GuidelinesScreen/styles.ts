import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  anotherPictureIcon: {
    aspectRatio: 88 / 93,
    position: 'absolute',
    top: -dimensions[15],
    width: dimensions[22],
  },
  challengeIcon: { width: dimensions[17] },
  list: {
    height: '100%',
    overflow: 'visible',
  },
  mainCardContent: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingBottom: dimensions[7.5],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  mainCardContentWrapper: { alignItems: 'center' },
  mainCardDescription: {
    color: colors.onyx,
    textAlign: 'center',
  },
  noDatingIcon: { width: dimensions[16] },
  wrapper: {
    overflow: 'visible',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
