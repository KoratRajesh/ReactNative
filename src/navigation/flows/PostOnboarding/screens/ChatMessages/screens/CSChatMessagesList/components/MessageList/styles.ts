import { StyleSheet } from 'react-native';

import { dimensions, gridSystem, colors } from '@foundation';

const styles = StyleSheet.create({
  csQueryInitiationWrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 12,
    marginVertical: 12,
    paddingVertical: 12,
  },
  dateWrapper: { marginTop: 12 },
  list: {
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[3],
  },
});

export default styles;
