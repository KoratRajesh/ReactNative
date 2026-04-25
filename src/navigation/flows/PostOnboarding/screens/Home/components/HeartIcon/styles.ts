import { borderRadii, colors } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  heartIcon: {
    alignItems: 'center',
    backgroundColor: colors.semantics.cinnamonRed,
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  wrapper: {
    borderRadius: borderRadii.full,
    padding: 1,
    position: 'absolute',
    right: -6,
    top: -4,
  },
});

export default styles;
