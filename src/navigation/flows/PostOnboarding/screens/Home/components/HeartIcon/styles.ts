import { borderRadii, colors } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  heartIcon: {
    alignItems: 'center',
    backgroundColor: colors.semantics.cinnamonRed,
    borderRadius: borderRadii.full,
    height: '100%',
    justifyContent: 'center',
    paddingHorizontal: 3,
    width: '100%',
  },
  wrapper: {
    backgroundColor: colors.greenShades.gShadesGreen_9,
    borderRadius: borderRadii.full,
    left: 15,
    // padding: 1.6,
    position: 'absolute',
    top: -3,
  },
});

export default styles;
