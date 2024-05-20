import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  verifyIconWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii['2xs'],
    height: dimensions[8],
    justifyContent: 'center',
    width: dimensions[8],
  },
  verifyTileWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors._newColors.others.coolMint3,
    borderRadius: 12,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    padding: dimensions[3],
    width: '100%',
  },
  wrapper: {
    alignContent: 'center',
    alignItems: 'center',
    flexDirection: 'column',
    gap: dimensions[4],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
