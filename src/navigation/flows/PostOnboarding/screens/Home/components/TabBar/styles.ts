import { StyleSheet } from 'react-native';
import { borderWidths, colors, dimensions } from '@foundation';

const BUTTON_HEIGHT = dimensions[12];

const styles = StyleSheet.create({
  iconButton: {
    alignItems: 'center',
    aspectRatio: 1,
    height: 24,
    width: 24,
  },
  iconsWrapper: {
    flexDirection: 'row',
    height: BUTTON_HEIGHT,
    justifyContent: 'space-between',
    top: 10,
  },
  tabBar: {
    paddingHorizontal: 32,

    paddingTop: dimensions[0.5],
    zIndex: 0,
  },
  wrapper: {
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderBottomColor: colors.common.transparent,
    borderLeftColor: colors.common.transparent,
    borderRightColor: colors.common.transparent,
    borderTopColor: colors.divider.dividerBlueDiv,
    borderWidth: borderWidths.normal,
  },
});

export default styles;
