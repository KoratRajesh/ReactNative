import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  headerWrapper: { gap: dimensions[2] },
  subTitleText: { color: colors.typography.onyx },
  titleText: { color: colors.typography.vampireBlack },
  toolTipHeadingWrap: {
    justifyContent: 'space-between',
  },
  toolTipInnerWrap: {
    alignItems: 'stretch',
    borderRadius: borderRadii['full'],
  },
  wrapper: {
    gap: dimensions[5],
  },
});

export { styles };
