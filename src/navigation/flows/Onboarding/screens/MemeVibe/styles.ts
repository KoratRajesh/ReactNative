import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  card: { flex: 1 },
  cardList: {
    paddingBottom: dimensions[32],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[8],
  },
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
