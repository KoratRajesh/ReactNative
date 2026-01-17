import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  bgGradient: StyleSheet.absoluteFillObject,
  button: {
    paddingHorizontal: 8,
  },
  buttonWrap: {
    height: 28,
  },
  buttonWrapper: {
    flexDirection: 'row',
    gap: dimensions[1],
  },
  coachWrap: {
    alignItems: 'center',
    aspectRatio: 1,
    height: dimensions[9],
    justifyContent: 'center',
  },
  info: {
    color: colors.typography.onyx,
  },
  title: {
    color: colors.typography.vampireBlack,
  },
  titleWrapper: {
    flex: 1,
    gap: 2,
  },
  whiteText: {
    color: colors.common.white,
  },
  wrapper: {
    alignItems: 'center',
    borderRadius: borderRadii.sm,
    flexDirection: 'row',
    gap: dimensions[2],
    marginHorizontal: dimensions[5],
    marginVertical: dimensions[2],
    overflow: 'hidden',
    padding: dimensions[2],
  },
});

export default styles;
