import { colors, dimensions, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  deleteOption: { color: colors._newColors.semantics.cinnamonRed },
  divider: {
    backgroundColor: colors._newColors.monoVariants.chillGrey_2,
    height: stroke['md'],

    marginHorizontal: dimensions[5],
  },
  option: { color: colors._newColors.typography.vampireBlack },
  optionWrapper: {
    alignItems: 'center',
    paddingVertical: dimensions[5],
  },
});

export default styles;
