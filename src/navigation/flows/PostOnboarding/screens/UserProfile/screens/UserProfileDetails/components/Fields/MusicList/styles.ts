import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  chip: {
    alignItems: 'center',
    backgroundColor: colors.titanPurple,
    borderRadius: borderRadii['xs'],
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[2],
  },
  chipImage: {
    aspectRatio: 1 / 1,
    borderColor: colors.lilacPurple,
    borderRadius: borderRadii['2xs'],
    borderWidth: borderWidths['normal'],
    height: dimensions[6],
  },
  chipTitle: { color: colors.vampireBlack },
  chipsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
  },
  contentWrapper: { gap: dimensions[3] },
  title: { color: colors.vampireBlack },
  wrapper: { gap: dimensions[7] },
});

export default styles;
