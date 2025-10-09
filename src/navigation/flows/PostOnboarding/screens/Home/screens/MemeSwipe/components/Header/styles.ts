import { colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
    width: '100%',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: dimensions[5],
  },
  headerIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[4.5],
  },
  headerText: { flex: 1 },
  unreadDot: {
    backgroundColor: colors.red,
    borderRadius: 100,
    height: 5,
    width: 5,
  },
});

export default styles;
