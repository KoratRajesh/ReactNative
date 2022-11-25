import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, dimensions } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'flex-start',
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths.thick,
    justifyContent: 'center',
    minHeight: dimensions[11],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
});

export default styles;
