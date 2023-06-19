import { StyleSheet } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

export const styles = StyleSheet.create({
  placeholderImageWrapper: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    borderBottomWidth: borderWidths['normal'],
    borderColor: colors.black,
    justifyContent: 'flex-end',
  },

  statusTile: {
    /**
     * Dimension value is subtracted to account for border radius visual distortion due to
     * nested views with the same radius.
     */
    borderBottomEndRadius: borderRadii['lg'] - dimensions[0.5],
    borderBottomStartRadius: borderRadii['lg'] - dimensions[0.5],
  },
});
