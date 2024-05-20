import { Platform, StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { borderRadii, colors, dimensions, outerShadows } from '@foundation';

const CARD_RADIUS = borderRadii['lg'];

const styles = StyleSheet.create({
  details: { gap: dimensions[4.5] },
  fab: {
    alignSelf: 'flex-end',
    aspectRatio: 1 / 1,
    backgroundColor: colors.coolMint3,
    borderRadius: borderRadii['sm'],
    height: dimensions[15],
  },
  fieldsWrapper: {
    flex: 1,
    justifyContent: 'space-between',
    paddingBottom: dimensions[4],
    paddingLeft: dimensions[3],
    paddingRight: dimensions[4],
    paddingTop: dimensions[6],
  },
  job: {
    borderRadius: borderRadii['md'],
    height: dimensions[4.5],
    width: dimensions[34],
  },
  matchPercent: {
    borderRadius: borderRadii['sm'],
    height: dimensions[3],
    width: dimensions[40],
  },
  name: {
    borderRadius: borderRadii['2xl'],
    height: dimensions[4.5],
    width: dimensions[32],
  },
  profilePic: {
    aspectRatio: 4 / 5,
    backgroundColor: colors.coolMint3,
    borderTopLeftRadius: CARD_RADIUS,
    borderTopRightRadius: CARD_RADIUS,
    justifyContent: 'space-between',
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[3],
  },
  pronoun: {
    borderRadius: borderRadii['2xl'],
    height: dimensions[4.5],
    width: dimensions[20],
  },
  pronounsWrapper: {
    flexDirection: 'row',
    gap: dimensions[2.5],
  },
  topBadge: {
    borderRadius: borderRadii['sm'],
    height: dimensions[3],
    width: dimensions[23],
  },
  wrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: CARD_RADIUS,
    flex: 1,
    ...Platform.select({
      android: {
        elevation: 5,
        overflow: 'hidden',
        shadowColor: colors._newColors.common.black,
      },
      ios: {
        shadowColor: colors._newColors.common.black + convertBase100ToHex(16),
        shadowOffset: {
          height: outerShadows.popUpCards.y,
          width: outerShadows.popUpCards.x,
        },
        shadowOpacity: 1,
      },
    }),
  },
});

export default styles;
