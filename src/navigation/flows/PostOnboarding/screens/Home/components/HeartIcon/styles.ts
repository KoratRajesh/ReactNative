import { borderRadii, colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  heartIcon: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.semantics.cinnamonRed,
    borderColor: colors.greenShades.gShadesGreen_8,
    borderRadius: borderRadii['full'],
    borderWidth: 1.6,
    flex: 1,
    justifyContent: 'center',
    left: 18,
    minWidth: dimensions[7.5],
    paddingHorizontal: 1.5,
    paddingVertical: 1,
    position: 'absolute',
    top: -3,
  },
});

export default styles;
