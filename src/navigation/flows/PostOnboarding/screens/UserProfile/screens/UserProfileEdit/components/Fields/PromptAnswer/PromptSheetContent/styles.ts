import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  headerSubtitle: { color: colors.onyx },
  headerWrapper: {
    marginBottom: dimensions[7],
    marginTop: dimensions[2],
  },
  list: {
    paddingBottom: dimensions[8],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  selectedTile: { backgroundColor: colors.comicYellow },
  tile: {
    alignItems: 'center',
    backgroundColor: colors.flashWhite,
    borderColor: colors.vampireBlack,
    borderRadius: borderRadii['md'],
    borderWidth: borderWidths['thicker'],
    flexDirection: 'row',
    padding: dimensions[4],
  },
  tileText: { flex: 1 },
  tileWrapper: { marginBottom: dimensions[5] },
  wrapper: {
    backgroundColor: colors.titanPurple,
    borderRadius: borderRadii['sm'],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[4],
  },
});

export default styles;
