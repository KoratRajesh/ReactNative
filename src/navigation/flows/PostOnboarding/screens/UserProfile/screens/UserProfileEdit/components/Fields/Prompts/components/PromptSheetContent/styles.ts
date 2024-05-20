import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  headerSubtitle: { color: colors._newColors.typography.vampireBlack },
  headerWrapper: {
    marginBottom: dimensions[7],
    marginTop: dimensions[2],
  },
  list: {
    paddingBottom: dimensions[8],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  selectedTile: {
    backgroundColor: colors._newColors.background.tidalGreen,
    borderColor: colors._newColors.greenShades.greenDull1,
  },
  tile: {
    alignItems: 'center',
    backgroundColor: colors._newColors.monoVariants.chillGrey_1,
    borderColor: colors._newColors.common.transparent,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths['thicker'],
    flexDirection: 'row',
    padding: dimensions[3],
  },
  tileText: { color: colors._newColors.common.black, flex: 1 },
  tileWrapper: { marginBottom: dimensions[5] },
});

export default styles;
