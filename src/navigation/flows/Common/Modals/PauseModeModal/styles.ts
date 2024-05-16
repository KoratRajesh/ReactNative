import { colors } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  modalWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: 20,
    left: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    width: Dimensions.get('screen').width - 40,
  },
});

export default styles;
