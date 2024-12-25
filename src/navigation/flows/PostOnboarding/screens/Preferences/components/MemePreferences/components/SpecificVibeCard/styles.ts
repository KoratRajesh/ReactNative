import { StyleSheet } from 'react-native';
import { dimensions, borderWidths, colors } from '@foundation';

const styles = StyleSheet.create({
  cardWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.common.transparent,
    borderRadius: dimensions[3],
    borderWidth: borderWidths['normal'],
    flexDirection: 'row',
    gap: dimensions[3],
    paddingBottom: dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingTop: dimensions[2],
    width: '50%',
  },
  gif: {
    borderRadius: dimensions[1],
    height: dimensions[8],
    width: dimensions[8],
  },
  selectedWrapper: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.divider.dividerBlueDiv,
  },
});

export { styles };
