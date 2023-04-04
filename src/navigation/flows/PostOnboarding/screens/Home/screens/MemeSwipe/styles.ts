import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    flex: 1,
    gap: dimensions[4.5],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'space-between',
    width: '100%',
  },
  headingWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
  },
  logo: {
    aspectRatio: 172 / 48,
    width: dimensions[36],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[5],
    paddingBottom: dimensions[5.5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
