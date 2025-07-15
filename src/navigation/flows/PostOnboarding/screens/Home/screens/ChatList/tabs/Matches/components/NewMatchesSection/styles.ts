import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';
const styles = StyleSheet.create({
  datesIcon: {
    aspectRatio: 1,
    height: dimensions[5.5],
  },
  heading: { color: colors.typography.vampireBlack },
  list: { gap: dimensions[3], paddingLeft: 20, paddingRight: 20 },
  listWrapper: {
    alignItems: 'flex-start',
    width: '100%',
  },
  modalList: { gap: dimensions[3] },
  titleWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: dimensions[5],
  },
  wrapper: { flex: 1, gap: dimensions[3] },
});

export default styles;
