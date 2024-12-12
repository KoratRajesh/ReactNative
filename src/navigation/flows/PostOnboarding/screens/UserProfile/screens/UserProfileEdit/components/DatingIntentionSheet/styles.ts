import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  flatListContent: { paddingBottom: 8 },
  header: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  itemSeparator: { height: 16 },
  tile: { flexDirection: 'row', gap: dimensions[3] },
  wrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[1],
  },
});

export default styles;
