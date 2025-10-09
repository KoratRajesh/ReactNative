import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  borderGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii.lg,
  },
  bundleIncludes: {
    color: colors.typography.blueDisabled_2,
    fontFamily: GTMaruFont.Medium,
    fontSize: 12,
    letterSpacing: 2,
    lineHeight: 18,
  },
  bundleIncludesTitleWrap: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  bundleIncludesWrap: { gap: 20, paddingHorizontal: 20 },
  buttonWrapper: {
    backgroundColor: colors.common.white,
    elevation: 25,
    gap: dimensions[3],
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[3],
    shadowColor: colors.common.black,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.15,
    shadowRadius: dimensions[1],
  },
  comboHeaderInfoWrap: {
    paddingHorizontal: dimensions[5],
  },
  comboInfoWrap: {
    gap: dimensions[10],
    paddingBottom: 40,
    paddingTop: dimensions[3],
  },
  headerWrap: { bottom: 14, left: dimensions[5], position: 'absolute' },
  heartDivider: {
    alignSelf: 'center',
    flex: 1,
    height: 5,
  },
  iconAssetUrl: { aspectRatio: 1, width: dimensions[7] },
  includeUnit: { color: colors.typography.onyx, textAlign: 'center' },
  includesItemWrap: { justifyContent: 'center' },
  includesQty: { textAlign: 'center' },
  originalPrice: {
    color: colors.typography.onyx,
    textAlign: 'center',
    textDecorationLine: 'line-through',
  },
  originalPriceText: { color: colors.typography.onyx, textAlign: 'center' },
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
  planIncludesInfoView: {
    alignItems: 'center',
    gap: 12,
  },
  productIncludesList: {
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'center',
  },
  productIncludesListSeprator: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    borderRadius: 1,
    height: '100%',
    marginHorizontal: 20,
    width: 2,
  },
  productInfoListSeprator: {
    alignItems: 'center',
    padding: 12,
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
    lineHeight: 24,
  },
  termsText: {
    color: colors.typography.onyx,
    textAlign: 'center',
    textDecorationLine: 'underline',
  },
  titleView: {
    alignItems: 'center',
    paddingBottom: dimensions[3],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
