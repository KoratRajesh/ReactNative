import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  flatListContent: { paddingBottom: 8 },
  itemSeparator: { height: 16 },
  subTitle: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  tile: { flexDirection: 'row', gap: dimensions[3] },
  title: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  titleWrapper: {
    gap: dimensions[2],
  },
  wrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[1],
  },
});

export default styles;
