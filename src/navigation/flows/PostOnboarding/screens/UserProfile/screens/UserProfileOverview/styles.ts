import { StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  cardWrapper: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'column',
    gap: 12,
    padding: 16,
    width: 291,
  },
  headerWrapper: {
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1,
  },
  listWrapper: { paddingTop: dimensions[68] },
  metaText: {
    textAlign: 'center',
  },
  monetizationWrapper: {
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  wrapper: {
    flex: 1,
    position: 'relative',
  },
});

export default styles;
