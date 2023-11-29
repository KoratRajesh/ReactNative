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
  headerSubtitle: { color: colors.vampireBlack },
  headerWrapper: {
    marginBottom: dimensions[7],
    marginTop: dimensions[2],
  },
  list: {
    paddingBottom: dimensions[8],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  selectedTile: {
    backgroundColor: colors.tidalGreen,
    borderColor: colors.fernGreen,
  },
  tile: {
    alignItems: 'center',
    backgroundColor: colors.blueL5,
    borderColor: colors.transparent,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths['thicker'],
    flexDirection: 'row',
    padding: dimensions[3],
  },
  tileText: { color: colors.black, flex: 1 },
  tileWrapper: { marginBottom: dimensions[5] },
  wrapper: {
    backgroundColor: colors.titanPurple,
    borderRadius: borderRadii['sm'],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[4],
  },
});

export default styles;
