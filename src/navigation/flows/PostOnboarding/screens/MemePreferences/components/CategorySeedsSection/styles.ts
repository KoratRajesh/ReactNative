import { Platform, StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { borderRadii, colors, dimensions, stroke } from '@foundation';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors._newColors.divider.dividerWhiteDiv,
    height: stroke['md'],
    width: '100%',
  },
  tile: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: dimensions[4],
  },
  tileLabel: { color: colors._newColors.typography.onyx },
  wrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii['lg'],
    elevation: 10,
    paddingBottom: dimensions[1],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[5],
    shadowColor: Platform.select({
      ios: colors._newColors.common.black + convertBase100ToHex(12),
      android: colors._newColors.common.black + convertBase100ToHex(50),
    }),
    shadowOffset: {
      height: 0,
      width: 0,
    },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
});

export default styles;
