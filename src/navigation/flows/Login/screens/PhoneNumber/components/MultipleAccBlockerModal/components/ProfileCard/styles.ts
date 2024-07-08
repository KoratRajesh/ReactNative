import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[18],
  },
  text: { textAlign: 'center' },
  textWrapper: {
    gap: dimensions[0.5],
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: dimensions[3],
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[3],
  },
});

export default styles;
