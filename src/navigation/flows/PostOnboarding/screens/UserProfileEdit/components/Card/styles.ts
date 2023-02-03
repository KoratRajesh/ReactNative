import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const styles = StyleSheet.create({
  divider: { marginVertical: dimensions[7] },
  firstDivider: {
    marginBottom: dimensions[7],
    marginTop: dimensions[3],
  },
  formWrapper: {
    paddingBottom: dimensions[10],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[5],
  },
  wrapper: {
    backgroundColor: colors.white,
    borderColor: colors.vampireBlack,
    borderRadius: borderRadii['lg'],
    borderWidth: borderWidths['normal'],
    flex: 1,
    overflow: 'hidden',
  },
});

export default styles;
