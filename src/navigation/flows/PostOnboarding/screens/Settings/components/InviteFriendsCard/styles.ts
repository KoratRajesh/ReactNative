import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderTopWidth: borderWidths.normal,
    height: dimensions[13],
    justifyContent: 'center',
    width: '100%',
  },
  cardDescription: {
    color: colors.onyx,
    paddingBottom: dimensions[4],
  },
  cardTitle: { paddingTop: dimensions[4] },
  contentTextWrapper: {
    flex: 1,
    gap: dimensions[2],
    marginRight: dimensions[2],
  },
  contentWrapper: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderTopLeftRadius: borderRadii.lg,
    borderTopRightRadius: borderRadii.lg,
    flexDirection: 'row',
    justifyContent: 'center',
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  icon: {
    aspectRatio: 60 / 54,
    padding: dimensions[2],
    width: dimensions[15],
  },
  label: { color: colors.vampireBlack },
  wrapper: {
    backgroundColor: colors.comicYellowLight,
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.normal,
    overflow: 'visible',
    position: 'relative',
    width: '100%',
  },
});

export default styles;
