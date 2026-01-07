import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  GTMaruFont,
} from '@foundation';
import { StyleSheet } from 'react-native';

const DIVIDER_COLOR = '#5C616685';
const BORDER_COLOR = '#212224';
const PRICE_TEXT = '#8B8B8B';
const SELECTED_CARD = '#272727';

const styles = StyleSheet.create({
  bgOverlay: StyleSheet.absoluteFillObject,
  bottomContainer: {
    backgroundColor: colors.typography.vampireBlack,
    gap: 20,
    paddingBottom: dimensions[10],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
  buttonWrap: {
    marginTop: 11,
  },
  crossIcon: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.typography.onyx,
    borderRadius: dimensions[4],
    borderWidth: borderWidths.normal,
    height: dimensions[8],
    justifyContent: 'center',
    left: 20,
    position: 'absolute',
    zIndex: 3,
  },
  crown: {
    aspectRatio: 1,
    height: 60,
    marginBottom: dimensions[3],
  },
  crownIcon: {
    bottom: 1,
    height: 20,
    width: 16,
  },
  dayOffer: {
    color: colors.common.black,
    fontFamily: GTMaruFont.Medium,
    fontSize: 14,
    letterSpacing: 1.5,
    lineHeight: 24,
  },
  divider: {
    backgroundColor: DIVIDER_COLOR,
    height: '100%',
    width: 1,
  },
  gradient: {
    alignContent: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: dimensions[2],
    marginVertical: dimensions[4],
    paddingVertical: 4,
    width: '100%',
  },
  gradientOverlay: {
    alignItems: 'center',
    bottom: 0,
    position: 'absolute',
    width: '100%',
  },
  greenText: {
    color: colors.background.tidalGreen,
    textAlign: 'center',
  },
  headerInside: {
    left: 0,
    position: 'absolute',
    right: 0,
  },
  headerTitle: {
    alignItems: 'center',
    height: dimensions[8],
    justifyContent: 'center',
    width: '100%',
  },
  headerWrapper: {
    flex: 1,
    width: '100%',
  },
  image: {
    flex: 1,
    width: '100%',
  },
  offText: {
    color: colors.common.white,
  },
  offeringIcon: {
    aspectRatio: 1,
    height: dimensions[6],
  },
  offeringInfoWrap: {
    alignItems: 'center',
    gap: 8,
  },
  offeringTitle: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
  },
  offerings: {
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'center',
    paddingTop: dimensions[3],
    width: '100%',
  },
  originalPricePrice: {
    color: colors.typography.blueDisabled,
    textDecorationLine: 'line-through',
  },
  originalPriceTitle: {
    color: colors.typography.blueDisabled,
    textAlign: 'center',
  },
  originalPriceWrapper: {
    alignSelf: 'center',
    backgroundColor: colors.typography.vampireBlack,
    borderColor: colors.primary.yaleBlue,
    borderRadius: 11,
    borderWidth: 1,
    height: 22,
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
    position: 'absolute',
    top: -11,
  },
  pipCrown: {
    aspectRatio: 1,
    height: 54,
    marginBottom: dimensions[2],
  },
  planCardSelected: {
    backgroundColor: SELECTED_CARD,
    borderColor: colors.background.tidalGreen,
    borderWidth: 0.8,
  },
  planCardWrap: {
    backgroundColor: colors.typography.vampireBlack,
    borderColor: BORDER_COLOR,
    borderRadius: borderRadii.md,
    borderWidth: 1.2,
    flex: 1,
    gap: dimensions[2],
    height: 112,
    justifyContent: 'center',
    paddingHorizontal: dimensions[1],
  },
  plansWrap: {
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'space-between',
    width: '100%',
  },
  premiumText: {
    color: colors.semantics.cosmicYellowYellow_1,
  },
  priceCardOriginalPrice: {
    color: PRICE_TEXT,
    textAlign: 'center',
    textDecorationLine: 'line-through',
  },
  singleDayWrap: {
    alignItems: 'center',
    bottom: 0,
    position: 'absolute',
    width: '100%',
  },
  tDisabled: {
    borderColor: colors.typography.tDisabled,
  },
  welcomeOffer: {
    color: colors.divider.dividerGreenDiv,
    fontFamily: GTMaruFont.Medium,
    fontSize: 14,
    letterSpacing: 1.5,
    lineHeight: 24,
  },
  whiteText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  wrapper: {
    backgroundColor: colors.typography.vampireBlack,
    flex: 1,
  },
});

export default styles;
