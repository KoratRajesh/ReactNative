import { StyleSheet } from 'react-native';

import { convertBase100ToHex } from '@utils';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  bottomMenu: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[2],
    shadowColor:
      colors._newColors.typography.vampireBlack + convertBase100ToHex(6),
    shadowOffset: {
      height: -6,
      width: 2,
    },
    shadowOpacity: 1,
    shadowRadius: 10,
  },
  bottomMenuLeftPlaceholder: {
    aspectRatio: 1 / 1,
    width: dimensions[10],
  },
  contentWrapper: { flex: 1 },
  header: { gap: dimensions[2], marginTop: dimensions[3] },
  headerDescription: { color: colors._newColors.typography.onyx },
  headerWrapper: {
    gap: dimensions[6],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  listWrapper: {
    paddingBottom: dimensions[0],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[3],
  },
  tileWrapper: { marginBottom: dimensions[6] },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
  },
});

export default styles;
