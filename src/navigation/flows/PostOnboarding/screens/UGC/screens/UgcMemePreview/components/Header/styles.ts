import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  headerText: {
    color: colors._newColors.common.white,
  },
});

export default styles;
