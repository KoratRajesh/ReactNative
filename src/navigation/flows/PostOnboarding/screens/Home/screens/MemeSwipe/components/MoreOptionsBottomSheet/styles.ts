import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  moreOptionsButton: {
    alignItems: 'center',
    backgroundColor: colors._newColors.monoVariants.chillGrey_1,
    borderColor: colors._newColors.monoVariants.chillGrey_3,
    borderRadius: dimensions[4],
    borderWidth: 1.2,
    flex: 1,
    gap: dimensions[2],
    padding: dimensions[3],
  },
});

export default styles;
