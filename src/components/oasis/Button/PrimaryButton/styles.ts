import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  lgShadowView: {
    alignItems: 'center',
    borderRadius: borderRadii.md,
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  lgStreachShadowView: {
    alignItems: 'center',
    borderRadius: borderRadii.md,
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  lgStreachWrapper: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.lg,
    flex: 1,
    height: dimensions[11],
  },
  lgWrapper: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.md,
    height: dimensions[11],
  },
  m2ShadowView: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  m2Wrapper: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.full,
    height: dimensions[7],
  },
  mdLgStreachShadowView: {
    alignItems: 'center',
    height: 48,
    justifyContent: 'center',
    width: '100%',
  },
  mdLgStreachWrapper: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['3xl'],
    flex: 1,
    height: dimensions[12],
  },
  mdShadowView: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  mdStreachShadowView: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  mdStreachWrapper: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.full,
    flex: 1,
    height: dimensions[9],
  },
  mdWrapper: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.full,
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
