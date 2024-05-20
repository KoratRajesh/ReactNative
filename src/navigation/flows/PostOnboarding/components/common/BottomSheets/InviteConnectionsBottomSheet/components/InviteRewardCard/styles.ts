import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  topWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  wrapper: {
    backgroundColor: colors._newColors.common.white,
    borderColor: colors._newColors.monoVariants.chillGrey_1,
    borderRadius: 16,
    borderWidth: 1.2,
    gap: 8,
    padding: 16,
    width: '100%',
  },
});

export default styles;
