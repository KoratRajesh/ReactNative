import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  headerRightButtonIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[6],
  },
  innerWrapper: {
    flex: 1,
    paddingBottom: dimensions[5.5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  logo: {
    aspectRatio: 172 / 48,
    width: dimensions[36],
  },
  wrapper: { flex: 1 },
});

export default styles;
