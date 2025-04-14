import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';
import { convertBase100ToHex } from '@utils';

const styles = StyleSheet.create({
  background: {
    backgroundColor: colors.typography.vampireBlack,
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
    height: '50%',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    width: '100%',
  },
  continWrapper: {
    borderRadius: borderRadii.md,
    bottom: dimensions[2],
    flexDirection: 'row',
    gap: 8,
    padding: dimensions[2],
    // position: 'absolute',
    width: '100%',
  },
  sheet: {
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack,
    borderBottomLeftRadius: borderRadii.lg,
    borderBottomRightRadius: borderRadii.lg,
    height: 132,
    justifyContent: 'center',
    paddingBottom: dimensions[2],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[16],
    width: '100%',
  },
  sheetText: {
    color: colors.red,
  },
  snacbarImage: { height: 40, width: 46 },
});

export default styles;
