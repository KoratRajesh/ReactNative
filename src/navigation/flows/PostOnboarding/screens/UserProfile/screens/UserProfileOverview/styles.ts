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
  listWrapper: { paddingTop: dimensions[2] },
  metaText: {
    textAlign: 'center',
  },
  monetizationWrapper: {
    gap: dimensions[3],
    marginTop: 8,
    paddingBottom: 4,
    paddingLeft: dimensions[5],
    paddingRight: dimensions[5],
    paddingTop: 4,
  },
  viewHeight: {
    height: 20,
  },
  viewSpacing: {
    paddingHorizontal: 20,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
