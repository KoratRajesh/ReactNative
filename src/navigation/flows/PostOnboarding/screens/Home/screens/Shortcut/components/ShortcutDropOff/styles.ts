import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const discountColor = '#0D6268';
const styles = StyleSheet.create({
  backgroundWrapper: { ...StyleSheet.absoluteFillObject },
  bottomContainer: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: 20,
    overflow: 'hidden',
    paddingBottom: dimensions[5],
  },
  buttonWrap: {
    gap: dimensions[5],
    paddingHorizontal: dimensions[4],
  },
  crossIcon: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.typography.onyx,
    borderRadius: dimensions[4],
    borderWidth: borderWidths.normal,
    height: dimensions[8],
    justifyContent: 'center',
    position: 'absolute',
    right: 12,
    top: 12,
  },
  discountLabel: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    color: discountColor,
    paddingHorizontal: dimensions[2],
    top: -dimensions[2],
  },
  headerImage: {
    aspectRatio: 346 / 251,
    width: '100%',
  },
  infoText: {
    color: colors.background.white,
    textAlign: 'center',
  },
  infoWrap: {
    alignItems: 'center',
    gap: 20,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
  introducingText: {
    color: colors.greenShades.greenDull1,
  },
  plansWrapper: {
    flexDirection: 'row',
    gap: dimensions[4],
  },
  popularWrapper: {
    alignSelf: 'center',
    position: 'absolute',
    top: -6,
    zIndex: 3,
  },
  priceCardWrap: { marginTop: dimensions[2] },
  pricingWrapper: {
    gap: dimensions[4],
  },
  progressBar: {
    backgroundColor: colors.background.tidalGreen,
    height: '100%',
  },
  shortCutTitle: {
    color: colors.background.tidalGreen,
  },
  shortcutIcon: {
    aspectRatio: 1,
    height: dimensions[20],
  },
  shortcutIconWrap: {
    alignItems: 'center',
    alignSelf: 'center',
    aspectRatio: 1,
    height: '100%',
    justifyContent: 'center',
    position: 'absolute',
  },
  wrapper: {
    backgroundColor: colors.common.black + convertBase100ToHex(80),
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[10],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
