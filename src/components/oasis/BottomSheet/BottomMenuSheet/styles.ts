import { StyleSheet } from 'react-native';

import { borderRadii, colors, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  sheet: {
    backgroundColor: colors.white,
    borderRadius: borderRadii['lg'],
    marginHorizontal: gridSystem.screenGrid.horizontalPadding,
    overflow: 'hidden',
  },
  sheetWrapperBackground: { backgroundColor: colors.transparent },
});

export default styles;
