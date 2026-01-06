import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const BORDER_COLOR = '#1D424C';

const styles = StyleSheet.create({
  greenText: {
    color: colors.background.tidalGreen,
    textAlign: 'center',
  },
  offeringTitle: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
  },
  originalPrice: {
    textDecorationLine: 'line-through',
  },
  planCardSelected: {
    borderColor: colors.background.tidalGreen,
    borderWidth: 0.8,
  },
  planCardWrap: {
    borderColor: BORDER_COLOR,
    borderRadius: borderRadii.md,
    borderWidth: 1.2,
    flex: 1,
    gap: dimensions[2],
    height: 112,
    justifyContent: 'center',
    paddingHorizontal: dimensions[1],
  },
  priceCardOriginalPrice: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  saveWrapper: { alignSelf: 'center', position: 'absolute', top: -6 },
  whiteText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
