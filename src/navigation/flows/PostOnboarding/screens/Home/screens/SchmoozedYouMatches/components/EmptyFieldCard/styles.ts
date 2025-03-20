import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrap: { width: '100%' },
  icon: { aspectRatio: 1, height: dimensions[8] },
  iconView: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    borderRadius: borderRadii.full,
    height: dimensions[15],
    justifyContent: 'center',
    width: dimensions[15],
  },
  insideWrap: { gap: dimensions[3] },
  subTitleText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  titleText: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[6],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
