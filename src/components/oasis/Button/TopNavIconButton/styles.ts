import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  lNormal: { height: dimensions[8] },
  lShadowView: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  lWrapper: { height: dimensions[8] },
  lgNormal: { height: dimensions[10] },
  lgShadowView: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  lgWrapper: { height: dimensions[10] },
  mdNormal: {
    height: dimensions[8],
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
  smNormal: {
    height: dimensions[6],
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
    aspectRatio: 1 / 1,
    height: dimensions[10],
    justifyContent: 'center',
  },
  xlNormal: { height: dimensions[11] },
  xlShadowView: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  xlWrapper: {
    height: dimensions[11],
  },
  xxxlNormal: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    height: dimensions[17],
    justifyContent: 'center',
  },
  xxxlShadowView: {
    alignItems: 'center',
    height: '100%',
    justifyContent: 'center',
    width: '100%',
  },
  xxxlWrapper: {
    height: dimensions[17],
  },
});

export default styles;
