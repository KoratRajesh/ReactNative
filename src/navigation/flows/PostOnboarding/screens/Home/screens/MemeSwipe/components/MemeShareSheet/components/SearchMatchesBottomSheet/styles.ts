import { StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { borderRadii, colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    bottom: 0,
    elevation: 10,
    left: 0,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[4],
    position: 'absolute',
    right: 0,
    shadowColor:
      colors._newColors.typography.vampireBlack + convertBase100ToHex(12),
    shadowOffset: {
      height: -6,
      width: 2,
    },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  dummySearchBar: {
    alignItems: 'center',
    backgroundColor: colors.titanPurple,
    borderRadius: borderRadii['xl'],
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
  dummySearchBarText: { color: colors._newColors.typography.tDisabled },
  listWrapper: { gap: dimensions[3], paddingBottom: 12 },
  selectedContactsWrapper: { paddingBottom: dimensions[20] },
  wrapper: {
    flex: 1,
    gap: dimensions[5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[4],
  },
});

export default styles;
