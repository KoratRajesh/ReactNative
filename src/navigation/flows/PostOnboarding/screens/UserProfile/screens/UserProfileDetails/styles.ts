import { StyleSheet } from 'react-native';

import { gridSystem } from '@foundation';

const styles = StyleSheet.create({
  closeButtonWrapper: { alignItems: 'flex-end' },
  contentContainer: { flex: 1 },
  contentWrapper: { flex: 1 },
  innerWrapper: { flex: 1 },
  wrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
