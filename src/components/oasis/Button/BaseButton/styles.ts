import { Platform, StyleSheet } from 'react-native';

import { borderWidths, dimensions } from '@foundation';

const styles = StyleSheet.create({
  lgShadowView: {
    alignItems: 'center',
    alignSelf: 'stretch',
    borderWidth: borderWidths['thicker'],
    flexDirection: 'row',
    height: dimensions[13],
    justifyContent: 'center',
    paddingHorizontal: dimensions[6],
  },
  lgWrapper: { alignSelf: 'stretch' },
  mdShadowView: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: borderWidths['thicker'],
    flexDirection: 'row',
    height: dimensions[11],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
  mdWrapper: { alignSelf: 'flex-start' },
  smShadowView: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: borderWidths['thick'],
    flexDirection: 'row',
    height: dimensions[9],
    justifyContent: 'center',
    paddingHorizontal: dimensions[6],
  },
  smWrapper: { alignSelf: 'flex-start' },
  stack: {
    alignItems: 'center',
    zIndex: Platform.select({ web: 1 }),
  },
});

export default styles;
