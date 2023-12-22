import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const CARD_RADIUS = borderRadii['lg'];

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: CARD_RADIUS,
    flex: 1,
    gap: dimensions[4],
  },
  cardContentWrapper: {
    flex: 1,
    // paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  csButton: {
    bottom: dimensions[4],

    position: 'absolute',
    right: dimensions[4],
  },
  csButtonImage: {
    flex: 1,
    height: dimensions[16],
    resizeMode: 'contain',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
    width: '100%',
  },
  headingWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  tabSwitcherWrapper: {
    backgroundColor: colors.chillGrey1,
    borderTopLeftRadius: CARD_RADIUS,
    borderTopRightRadius: CARD_RADIUS,
    paddingHorizontal: dimensions[2],
    paddingTop: dimensions[5],
  },
  unreadIndicator: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.cinnabarRed,
    borderColor: colors.white,
    borderRadius: borderRadii['full'],
    borderWidth: 1.8,
    height: dimensions[3.5] + 3.6,
    justifyContent: 'center',
    position: 'absolute',
    right: dimensions[0],
    top: -dimensions[2],
    width: dimensions[3.5] + 3.6,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
    paddingBottom: dimensions[5.5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
