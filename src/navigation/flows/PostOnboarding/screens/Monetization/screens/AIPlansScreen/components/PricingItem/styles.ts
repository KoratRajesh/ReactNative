import { colors, dimensions } from '@foundation';
import { DesignSystem } from '@utils';
import { StyleSheet } from 'react-native';

const designSystem = new DesignSystem();
const styles = StyleSheet.create({
  aiHeaderInfoWrap: {
    paddingHorizontal: dimensions[5],
  },
  aiPlanInfoWrap: {
    gap: dimensions[10],
    paddingBottom: 40,
    paddingTop: dimensions[3],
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
    paddingTop: dimensions[4],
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
  plansWrapper: {
    flexDirection: 'row',
    gap: 16,
    marginLeft: 20,
    marginRight: 20,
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
  titleView: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[6],
    paddingBottom: dimensions[3],
  },
});

export default styles;
