import { StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  backWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  buttonWrapper: {
    backgroundColor: colors.common.white,
    bottom: 0,
    elevation: 10,
    left: 0,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[4],
    position: 'absolute',
    right: 0,
    shadowColor: colors.typography.vampireBlack + convertBase100ToHex(12),
    shadowOffset: {
      height: -6,
      width: 2,
    },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  dummySearchBarText: { color: colors.typography.tDisabled },
  listWrapper: { gap: dimensions[3], paddingBottom: 12 },
  selectedContactsWrapper: { paddingBottom: dimensions[20] },
  titleText: { color: colors.typography.vampireBlack },
  wrapper: {
    flex: 1,
    gap: dimensions[6],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
