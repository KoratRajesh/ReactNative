import { colors, dimensions } from '@foundation';
import { DesignSystem } from '@utils';
import { StyleSheet } from 'react-native';

const designSystem = new DesignSystem();
const styles = StyleSheet.create({
  freeCardWrapper: {
    gap: dimensions[6],
    marginTop: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  header: {
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  innerWrapper: {
    gap: dimensions[2],
    paddingTop: dimensions[5],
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
  planTextWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    marginTop: dimensions[2],
  },
  plansWrapper: {
    flexDirection: 'row',
    gap: 16,
    marginLeft: 20,
    marginRight: 20,
  },
  plansWrapperSingle: {
    marginLeft: 0,
    marginRight: 0,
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
  pricingWrapperSingle: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  saveWrapper: { alignSelf: 'center', position: 'absolute', top: -6 },
  selectorText: {
    color: colors.typography.blueDisabled_2,
  },
  selectorTextWrap: {
    paddingHorizontal: 20,
  },
  titleView: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[6],
    paddingBottom: dimensions[3],
  },
});

export default styles;
