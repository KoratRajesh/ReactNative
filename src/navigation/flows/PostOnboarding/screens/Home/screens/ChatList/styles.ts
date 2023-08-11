import { Platform, StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const CARD_RADIUS = borderRadii['lg'];

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: CARD_RADIUS,
    elevation: 10,
    flex: 1,
    gap: dimensions[4],
    shadowColor: Platform.select({
      ios: colors.black + convertBase100ToHex(12),
      android: colors.black + convertBase100ToHex(60),
    }),
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  cardContentWrapper: {
    flex: 1,
    // paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  // eslint-disable-next-line react-native/no-color-literals
  csButton: {
    aspectRatio: 1 / 1,

    bottom: dimensions[2],
    elevation: 10,

    height: dimensions[13],
    position: 'absolute',
    right: dimensions[3],
  },
  csButtonImage: {
    resizeMode: 'contain',
    //aspectRatio: 1 / 1,
    // eslint-disable-next-line react-native/sort-styles
    height: dimensions[16],
    flex: 1,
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
  wrapper: {
    flex: 1,
    gap: dimensions[4],
    paddingBottom: dimensions[5.5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
