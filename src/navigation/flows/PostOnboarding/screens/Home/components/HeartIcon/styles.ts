import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  heartIcon: {
    backgroundColor: colors._newColors.semantics.cinnamonRed,
    borderColor: colors._newColors.background.tidalGreen,
    borderRadius: borderRadii['full'],
    borderWidth: 1.6,
    height: dimensions[3],
    position: 'absolute',
    right: -1,
    top: -2,
    width: dimensions[3],
  },
});

export default styles;
