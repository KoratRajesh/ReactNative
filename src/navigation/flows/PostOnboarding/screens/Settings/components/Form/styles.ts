import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const styles = StyleSheet.create({
  genderSection: { gap: dimensions[5] },
  title: { alignSelf: 'center' },
  wrapper: {
    backgroundColor: colors.white,
    borderColor: colors.black,
    borderRadius: borderRadii['lg'],
    borderWidth: borderWidths['normal'],
    gap: dimensions[6],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[6],
  },
});

export default styles;
