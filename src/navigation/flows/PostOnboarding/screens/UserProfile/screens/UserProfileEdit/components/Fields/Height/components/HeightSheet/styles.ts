import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: { textAlign: 'center' },
  height: {
    alignSelf: 'center',
    backgroundColor: colors._newColors.monoVariants.chillGrey_1,
    borderRadius: borderRadii.full,
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[2],
  },
  heightValue: {
    color: colors._newColors.primary.yaleBlue,
  },
  innerWrapper: {
    gap: dimensions[9],
  },
  sliderWrapper: {
    gap: dimensions[12],
    paddingHorizontal: dimensions[5],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
  },
});

export default styles;
