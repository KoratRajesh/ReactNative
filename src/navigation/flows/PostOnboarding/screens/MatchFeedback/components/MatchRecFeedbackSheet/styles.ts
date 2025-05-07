import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  gradientBg: {
    height: '100%',
    position: 'absolute',
    width: '100%',
  },
  topViewWrap: {
    // borderRadius: borderRadii.lg,
    height: dimensions[72],
  },
  verifyIconWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii['2xs'],
    height: dimensions[8],
    justifyContent: 'center',
    width: dimensions[8],
  },
  wrapper: {
    gap: dimensions[4],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
