import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

export const styles = StyleSheet.create({
  buttonWrapper: {
    alignItems: 'center',
    gap: dimensions[3],
  },
  buttonWrapperText: { color: colors._newColors.typography.onyx },
  contentWrapper: {
    alignItems: 'center',
    gap: dimensions[8],
  },
  descriptionContentWrapper: {
    gap: dimensions[2],
    width: '100%',
  },
  header: {
    alignItems: 'center',
    gap: dimensions[3],
    justifyContent: 'center',
  },
  headerDescription: { textAlign: 'center' },
  image: {
    aspectRatio: 1 / 1,
    borderRadius: borderRadii['full'],
    height: dimensions[48],
  },
  moreFunText: { textAlign: 'center' },
  moreFunWrapper: {
    backgroundColor: colors.coolMint4,
    borderRadius: dimensions[3],
    paddingVertical: dimensions[2],
    width: '100%',
  },
  notifyText: {
    color: colors._newColors.typography.onyx,
    textAlign: 'center',
  },
  wrapper: {
    flexDirection: 'column',
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingVertical: dimensions[6.5],
  },
});
