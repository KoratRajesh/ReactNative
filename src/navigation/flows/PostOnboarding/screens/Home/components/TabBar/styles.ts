import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const BUTTON_HEIGHT = dimensions[12];

const styles = StyleSheet.create({
  floatingButton: {
    alignItems: 'center',
    borderRadius: borderRadii.full,
    height: 52,
    justifyContent: 'center',
    overflow: 'hidden',
    top: -10,
    width: 52,
  },
  iconButton: {
    alignItems: 'center',
    aspectRatio: 1,
    flex: 1,
    paddingTop: 10,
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
