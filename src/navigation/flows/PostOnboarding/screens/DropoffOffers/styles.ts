import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgOverelay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black + convertBase100ToHex(80),
  },
  blueText: {
    color: colors.primary.blueShadesBlue_3,
    textAlign: 'center',
  },
  bottomWrapper: {
    gap: dimensions[6],
  },
  buttonWrapper: {
    paddingHorizontal: dimensions[5],
  },
  card1Wrap: {
    alignSelf: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    bottom: 32,
    gap: dimensions[10],
    height: 500,
    overflow: 'hidden',
    paddingBottom: dimensions[5],
    position: 'absolute',
    width: '100%',
  },
  headerBgImage: StyleSheet.absoluteFillObject,
  headerView: {
    height: 194,
    width: '100%',
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[10],
    height: 500,
    overflow: 'hidden',
    paddingBottom: dimensions[5],
  },
  introLottie: StyleSheet.absoluteFillObject,
  offImage: {
    alignSelf: 'center',
    aspectRatio: 100 / 78,
    bottom: -50,
    height: 100,
    position: 'absolute',
  },
  offeringTitle: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  planCardSelected: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull1,
    borderWidth: 1,
  },
  planCardWrap: {
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: borderRadii.sm,
    flex: 1,
    gap: dimensions[3],
    height: 118,
    justifyContent: 'center',
    width: 90,
  },
  planInfBottom: {
    gap: 4,
  },
  planInfoTop: {
    gap: 2,
  },
  plansWrap: {
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
    width: '100%',
  },
  priceCardOriginalPrice: {
    color: colors.typography.onyx,
    textAlign: 'center',
    textDecorationLine: 'line-through',
  },
  text: {
    paddingBottom: dimensions[1],
    paddingHorizontal: dimensions[5],
    textAlign: 'center',
  },
  vempireText: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  wrapper: {
    // backgroundColor: colors.common.black + convertBase100ToHex(80),
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
