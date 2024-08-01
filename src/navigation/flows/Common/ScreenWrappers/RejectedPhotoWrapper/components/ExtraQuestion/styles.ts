import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  sheetsWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[4],
    borderWidth: 1.2,
    gap: dimensions[7],
    marginHorizontal: dimensions[5],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[4],
  },
  unreadWrapper: {
    backgroundColor: colors.semantics.cinnamonRed,
    borderColor: colors.common.white,
    borderRadius: borderRadii['full'],
    borderWidth: 1.2,
    height: dimensions[3],
    position: 'absolute',
    right: dimensions[1],
    top: -dimensions[1],
    width: dimensions[3],
    zIndex: 2,
  },
});

export default styles;
