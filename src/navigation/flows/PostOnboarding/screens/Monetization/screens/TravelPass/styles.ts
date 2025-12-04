import { colors, dimensions } from '@foundation';
import { DesignSystem } from '@utils';
import { StyleSheet } from 'react-native';

const designSystem = new DesignSystem();

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors.common.white,
    borderTopColor: colors.monoVariants.chillGrey_2,
    borderTopWidth: 1.2,
    gap: 12,
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[3],
  },
  header: {
    paddingHorizontal: dimensions[5],
    position: 'absolute',
    width: '100%',
  },
  innerWrapper: {
    gap: dimensions[2],
    paddingTop: dimensions[3],
  },
  paginationContainer: {
    alignItems: 'center',
    height: 30,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
  },
  paginationInside: {
    flexDirection: 'row',
    gap: 8,
  },
  plansWrapper: {
    flexDirection: 'row',
    gap: 16,
    marginLeft: 20,
    marginRight: 20,
  },
  premiumImage: {
    aspectRatio: 232 / 158,
    backgroundColor: colors.common.transparent,
    marginTop: dimensions[12],
    width: designSystem.screenWidth - 40,
  },
  premiumImageWrap: { gap: dimensions[4] },
  pricingItemHeader: {
    paddingHorizontal: dimensions[5],
  },
  pricingWrapper: {
    gap: dimensions[4],
    paddingTop: dimensions[3],
  },
  saveWrapper: { alignSelf: 'center', position: 'absolute', top: -6 },
  termsText: {
    color: colors.typography.onyx,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  titleView: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: dimensions[3],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
