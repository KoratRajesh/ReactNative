import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const BUTTON_HEIGHT = dimensions[13];

const styles = StyleSheet.create({
  iconButton: {
    alignItems: 'center',
    aspectRatio: 4 / 3,
    height: '100%',
    justifyContent: 'center',
  },
  iconsWrapper: {
    alignItems: 'baseline',
    flexDirection: 'row',
    height: BUTTON_HEIGHT,
    justifyContent: 'space-around',
  },
  tabBar: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[0.5],
    zIndex: 0,
  },
});

export default styles;
