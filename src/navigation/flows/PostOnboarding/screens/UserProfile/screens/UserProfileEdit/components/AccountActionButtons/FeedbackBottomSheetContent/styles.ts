import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[3] },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
  },
  headerRightFallback: { width: dimensions[6] },
  subtextContent: { color: colors.onyx },
  wrapper: { gap: dimensions[6] },
});

export default styles;
