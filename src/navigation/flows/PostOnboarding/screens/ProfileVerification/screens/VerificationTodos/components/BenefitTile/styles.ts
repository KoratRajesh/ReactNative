import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  text: { color: colors.common.white, flex: 1 },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white_11,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[3],
  },
});

export default styles;
