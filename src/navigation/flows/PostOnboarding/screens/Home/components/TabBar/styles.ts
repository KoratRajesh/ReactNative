import { StyleSheet } from 'react-native';

import { borderWidths, colors, dimensions, gridSystem } from '@foundation';

const BUTTON_HEIGHT = dimensions[12];

const styles = StyleSheet.create({
  iconButton: {
    alignItems: 'center',
    aspectRatio: 4 / 3,
    height: '100%',
    justifyContent: 'center',
  },
  iconsWrapper: {
    flexDirection: 'row',
    height: BUTTON_HEIGHT,
    justifyContent: 'space-between',
  },
  tabBar: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[0.5],
    zIndex: 0,
  },
  wrapper: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderTopColor: colors.divider.dividerBlueDiv,
    borderWidth: borderWidths.thin,
  },
});

export default styles;
