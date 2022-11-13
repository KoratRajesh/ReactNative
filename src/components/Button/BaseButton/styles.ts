import { Platform, StyleSheet } from 'react-native';

import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  lgShadowView: {
    alignItems: 'center',
    alignSelf: 'stretch',
    flexDirection: 'row',
    height: dimensions[13],
    justifyContent: 'center',
    paddingHorizontal: dimensions[6],
  },
  lgWrapper: { alignSelf: 'stretch' },
  smShadowView: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    height: dimensions[11],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
  smWrapper: { alignSelf: 'flex-start' },
  stack: {
    alignItems: 'center',
    zIndex: Platform.select({ web: 1 }),
  },
});

export default styles;
