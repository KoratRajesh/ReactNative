import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: 20,
    gap: dimensions[5],

    paddingHorizontal: 20,
    paddingVertical: 20,
    width: '100%',
  },
});

export default styles;
