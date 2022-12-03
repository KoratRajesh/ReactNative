import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  card: {
    paddingBottom: dimensions[9],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[6],
  },
  cardTitle: { alignSelf: 'center' },
  contentWrapper: {
    alignItems: 'center',
    flex: 1,
  },
  innerWrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    width: '100%',
  },
  wrapper: {
    flex: 1,
    position: 'relative',
  },
});

export default styles;
