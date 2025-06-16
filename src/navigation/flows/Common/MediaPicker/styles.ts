import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    marginBottom: dimensions[3],
    paddingHorizontal: 20,
  },
  wrapper: {
    backgroundColor: colors.common.black,
    flex: 1,
  },
});

export default styles;
