import { borderRadii, colors, dimensions } from '@foundation';

import { Platform, StyleSheet } from 'react-native';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  background: {
    borderBottomLeftRadius: borderRadii.lg,
    borderBottomRightRadius: borderRadii.lg,
    height: '50%',
    position: 'absolute',
    width: '100%',
  },
  bottomLine: {
    alignSelf: 'center',
    backgroundColor: colors.common.white + convertBase100ToHex(16),
    borderRadius: borderRadii.full,
    height: dimensions[1.5],
    position: 'absolute',
    top: 0,
    width: dimensions[11],
  },
  container: {
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    width: '100%',
    zIndex: 3,
  },
  continWrapper: {
    ...StyleSheet.absoluteFillObject,
  },
  infoWrap: {
    flex: 1,
    gap: dimensions[1],
  },
  insideWrap: {
    borderRadius: borderRadii.md,
    bottom: dimensions[2],
    flexDirection: 'row',
    gap: dimensions[1],
    overflow: 'hidden',
    paddingHorizontal: dimensions[1],
    paddingVertical: dimensions[4],
    width: '100%',
  },
  sheet: {
    paddingHorizontal: dimensions[5],
    paddingTop: Platform.OS === 'ios' ? dimensions[16] : dimensions[14],
    width: '100%',
  },
  snacbarImage: { height: 40, width: 46 },
});

export default styles;
