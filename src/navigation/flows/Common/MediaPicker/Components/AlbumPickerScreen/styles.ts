import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  allowAccessButton: {
    alignItems: 'center',
    backgroundColor: colors.typography.vampireBlack,
    borderColor: colors.typography.onyx,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    padding: dimensions[3],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  wrapper: {
    backgroundColor: colors.common.black,
    flex: 1,
  },
});

export default styles;
