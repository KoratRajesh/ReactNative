import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionBar: {
    backgroundColor: colors.transparent,
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'flex-end',
    padding: dimensions[4],
  },
  media: { flex: 1 },
  wrapper: {
    flex: 1,
    position: 'relative',
  },
});

export default styles;
