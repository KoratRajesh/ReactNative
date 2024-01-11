import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  headerWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: dimensions[8],
    paddingHorizontal: dimensions[5],
    position: 'relative',
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
  },
});

export default styles;
