import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  fullHeightWrapper: { flex: 1 },
  placeholderImage: { aspectRatio: 358 / 417 },
  placeholderImageWrapper: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    borderBottomWidth: borderWidths['normal'],
    borderColor: colors.black,
    justifyContent: 'flex-end',
  },
  profileImage: {
    aspectRatio: 1 / 1,
    width: '100%',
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
