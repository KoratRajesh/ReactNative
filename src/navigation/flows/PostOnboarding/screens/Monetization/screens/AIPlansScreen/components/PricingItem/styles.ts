import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';
import { DesignSystem } from '@utils';
import { StyleSheet } from 'react-native';

const designSystem = new DesignSystem();
const styles = StyleSheet.create({
  aiHeaderInfoWrap: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[5],
  },
  aiPlanInfoWrap: {
    gap: dimensions[5],
    paddingBottom: 40,
    paddingTop: dimensions[1],
  },
  borderGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii.lg,
  },
  freeCardWrapper: {
    gap: dimensions[6],
    marginTop: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  header: {
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  heartDivider: {
    alignSelf: 'center',
    height: 5,
    width: 100,
  },
  innerWrapper: {
    gap: dimensions[1],
  },
  inviteWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: 12,
    gap: 12,
    padding: 16,
    width: '100%',
  },
  offerText: {
    textAlign: 'center',
  },
  planHeaderInfoImage: {
    aspectRatio: 1,
    width: dimensions[36],
  },
  planHeaderInfoView: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    flexDirection: 'row',
    margin: 1,
    overflow: 'hidden',
  },
  planText: {
    color: colors.typography.blueDisabled_2,
    fontFamily: GTMaruFont.Medium,
    fontSize: 12,
    letterSpacing: 2,
    lineHeight: 18,
  },
  planTitleWrap: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
  plansWrapper: {
    flexDirection: 'row',
    gap: 16,
    justifyContent: 'center',
  },
  popularWrapper: { alignSelf: 'center', position: 'absolute', top: -6 },
  premiumImage: {
    aspectRatio: 335 / 220,
    borderRadius: 12,
    width: designSystem.screenWidth - 40,
  },
  pricingWrapper: {
    gap: dimensions[4],
    paddingTop: dimensions[3],
  },
  productInfoWrap: {
    alignSelf: 'center',
    flex: 1,
    gap: 8,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  productName: {
    alignSelf: 'center',
    backgroundColor: colors.greenShades.gShadesGreen_8,
    color: colors.primary.blueShadesBlue_4,
    fontFamily: GTMaruFont.Bold,
    fontSize: 14,
    letterSpacing: 2,
    lineHeight: dimensions[6],
  },
  sepratorWrap: { gap: dimensions[2], paddingHorizontal: dimensions[5] },
  titleView: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[6],
    paddingBottom: dimensions[3],
  },
});

export default styles;
