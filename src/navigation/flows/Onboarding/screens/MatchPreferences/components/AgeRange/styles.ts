import { StyleSheet } from 'react-native';
import {
  borderRadii,
  colors,
  dimensions,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  ageRangeHeaderWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  ageRangeWrapper: {
    backgroundColor: colors.flashWhite,
    borderRadius: borderRadii['2xs'],
    flexDirection: 'row',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  rangeText: { color: colors.lilacPurple },
  wrapper: { gap: dimensions[2] },
});

export default styles;
