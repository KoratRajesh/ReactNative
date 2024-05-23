import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bulletText: { color: colors.typography.onyx, flex: 1 },
  bulletWrapper: { flexDirection: 'row', flex: 1, gap: dimensions[3] },
  header: { color: colors.typography.vampireBlack, textAlign: 'center' },

  infoWrapper: { gap: dimensions[4] },
  textWrapper: { gap: dimensions[3] },
  wrapper: {
    gap: dimensions[7],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[3],
  },
});

export default styles;
