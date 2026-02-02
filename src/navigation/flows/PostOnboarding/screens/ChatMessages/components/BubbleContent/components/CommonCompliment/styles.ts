import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  captionText: {
    color: colors.typography.onyx,
  },
  captionView: {
    backgroundColor: colors.greenShades.matchRecCard,
    borderBottomLeftRadius: borderRadii.sm,
    borderBottomRightRadius: borderRadii.sm,
    borderColor: colors.divider.dividerBlueDiv,
    justifyContent: 'center',
    padding: dimensions[2],
  },
  complimentAsset: {
    aspectRatio: 3 / 4,
    borderRadius: borderRadii.sm,
    width: '100%',
  },
  playIcon: {
    aspectRatio: 1,
    height: 40,
    left: '40%',
    position: 'absolute',
    top: '35%',
  },
});

export default styles;
