import { borderRadii, borderWidths, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  imageWrapper: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    height: '100%',
    justifyContent: 'center',
  },
  stack: {
    alignItems: 'center',
    height: dimensions[20] + dimensions[0.5],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[5],
    width: '100%',
  },
  wrapper: {
    borderRadius: borderRadii.zero,
    borderWidth: borderWidths.zero,
  },
});

export default styles;
