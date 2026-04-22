import { Dimensions, StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';

// const BUTTON_HEIGHT = dimensions[12];
// const BUTTON_WIDTH = (Dimensions.get('screen').width - 16) / 5.5;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
export const getDynamicIconWidth = (totalTabs: number) =>
  (SCREEN_WIDTH - 56) / (totalTabs || 5);
const ICON_HEIGHT = 36;

const styles = StyleSheet.create({
  activeIconButton: {
    backgroundColor: colors.greenShades.greenDull2 + convertBase100ToHex(40),
  },
  bgOverlay: StyleSheet.absoluteFillObject,
  capsuleContainer: {
    alignItems: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_8,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.full,
    borderWidth: 0.8,
    elevation: 8,
    flexDirection: 'row',
    padding: 6,
    shadowColor: colors.common.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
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
    borderRadius: borderRadii.lg,
    height: ICON_HEIGHT,
    justifyContent: 'center',
    // aspectRatio: 1,
    // paddingTop: 10,
    // width: BUTTON_WIDTH,
  },
  iconsWrapper: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    // height: BUTTON_HEIGHT,
    // justifyContent: 'space-between',
  },
  tabBar: {
    // paddingHorizontal: 8,
    paddingTop: dimensions[0.5],
    zIndex: 0,
  },
  wrapper: {
    // backgroundColor: colors.greenShades.gShadesGreen_8,
    // borderBottomColor: colors.common.transparent,
    // borderLeftColor: colors.common.transparent,
    // borderRightColor: colors.common.transparent,
    // borderTopColor: colors.divider.dividerBlueDiv,
    // borderWidth: borderWidths.normal,
    // marginTop: 4,
  },
});

export default styles;
