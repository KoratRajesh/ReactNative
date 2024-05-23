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
  headerSubtitle: { color: colors.typography.vampireBlack },
  headerWrapper: {
    marginBottom: dimensions[7],
    marginTop: dimensions[2],
  },
  list: {
    paddingBottom: dimensions[8],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  selectedTile: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.greenShades.greenDull1,
  },
  tile: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.common.transparent,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths['thicker'],
    flexDirection: 'row',
    padding: dimensions[3],
  },
  tileText: { color: colors.common.black, flex: 1 },
  tileWrapper: { marginBottom: dimensions[5] },
});

export default styles;
