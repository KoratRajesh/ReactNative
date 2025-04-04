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
  lgWrapper: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.md,
    height: dimensions[11],
  },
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
    overflow: 'hidden',
  },
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  xlShadowView: {
    alignItems: 'center',
    borderRadius: borderRadii.md,
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  xlWrapper: { borderRadius: borderRadii.md, height: dimensions[13] },
});

export default styles;
