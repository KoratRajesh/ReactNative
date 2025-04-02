import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  lgShadowView: {
    alignItems: 'center',
    borderRadius: borderRadii.md,
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  lgWrapper: { borderRadius: borderRadii.md, height: dimensions[13] },
  mdShadowView: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  mdWrapper: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    height: dimensions[9],
  },
  row: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    // zIndex: Platform.select({ web: 1 }),
  },
  smShadowView: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  smWrapper: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    height: dimensions[6],
  },
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default styles;
