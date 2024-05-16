import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 120,
  },
  text: { textAlign: 'center' },
  warning: {
    height: 20,
    position: 'absolute',
    right: '34%',
    top: '75%',
    width: 20,
  },
  wrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: dimensions[5],
    gap: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
});

export default styles;
