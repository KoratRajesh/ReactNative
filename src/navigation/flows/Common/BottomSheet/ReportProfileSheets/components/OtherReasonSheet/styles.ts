import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomSheetWrapper: {
    gap: dimensions[6],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  titleWrapper: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: dimensions[2],
    flexDirection: 'row',
    gap: dimensions[4],
    padding: dimensions[2],
  },
});

export default styles;
