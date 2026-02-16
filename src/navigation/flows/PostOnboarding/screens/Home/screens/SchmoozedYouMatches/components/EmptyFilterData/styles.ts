import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonText: {
    color: colors.primary.yaleBlue,
  },
  buttonWrap: {
    backgroundColor: colors.common.white,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  catBox: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: dimensions[25],
  },
  titleText: { color: colors.typography.onyx, textAlign: 'center' },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[6],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
