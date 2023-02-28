import { StyleSheet } from 'react-native';

import { gridSystem } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: 'column-reverse',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
