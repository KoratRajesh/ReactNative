import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomSheetContentWrapper: {
    paddingTop: dimensions[11],
    position: 'relative',
  },
  bottomSheetIndicatorTextWrapper: {
    alignItems: 'center',
    height: dimensions[10],
    justifyContent: 'center',
    position: 'absolute',
    top: dimensions[1],
    width: '100%',
  },
  placeholderImage: { aspectRatio: 358 / 417 },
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
  wrapper: {
    backgroundColor: colors.white,
    borderColor: colors.black,
    borderRadius: borderRadii['lg'],
    borderWidth: borderWidths['normal'],
    overflow: 'hidden',
  },
});

export default styles;
