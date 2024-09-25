import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },

  title: { color: colors.common.white },
});

export default styles;
