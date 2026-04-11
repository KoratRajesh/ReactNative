import { Dimensions, StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const BUTTON_HEIGHT = dimensions[12];
const BUTTON_WIDTH = (Dimensions.get('screen').width - 16) / 5.5;

const styles = StyleSheet.create({
  floatingButton: {
    alignItems: 'center',
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    overflow: 'hidden',
    top: -10,
    width: 52,
  },
  iconButton: {
    alignItems: 'center',
    aspectRatio: 1,
    paddingTop: 10,
    width: BUTTON_WIDTH,
  },
  iconsWrapper: {
    flexDirection: 'row',
    height: BUTTON_HEIGHT,
    justifyContent: 'space-between',
  },
  tabBar: {
    paddingHorizontal: 8,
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
    marginTop: 4,
  },
});

export default styles;
