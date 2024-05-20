import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const styles = StyleSheet.create({
  blueWrapper: {
    backgroundColor: colors._newColors.primary.blueShadesBlue_10,
    borderColor: colors._newColors.divider.dividerBlueDiv,
    borderWidth: borderWidths['normal'],
  },
  description: { color: colors._newColors.typography.onyx },
  infoContentWrapper: {
    flex: 1,
    gap: dimensions[2],
  },
  infoWrapper: {
    alignContent: 'space-around',
    flexDirection: 'row',
    gap: dimensions[4],
  },
  inviteImage: {
    aspectRatio: 1 / 1,
    width: dimensions[15],
  },
  shadowWrapper: {
    elevation: 5,
    shadowColor: colors._newColors.common.black,
    shadowOffset: { width: 2, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  title: { color: colors._newColors.common.black },
  wrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii.md,
    gap: dimensions[2],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[4],
  },
});

export default styles;
