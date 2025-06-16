import { StyleSheet } from 'react-native';

import { dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[6] },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  messageWrapper: { gap: dimensions[1] },
  wrapper: {
    gap: dimensions[13],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
