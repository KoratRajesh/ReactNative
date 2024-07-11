import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[11],
  },
  loginWrapper: { alignItems: 'center', marginLeft: 'auto' },
  text: { textAlign: 'center' },
  textWrapper: {
    gap: dimensions[0.5],
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[3],
  },
});

export default styles;
