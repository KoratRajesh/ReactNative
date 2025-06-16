import { StyleSheet } from 'react-native';
import { colors } from '@foundation';

const styles = StyleSheet.create({
  defaultRadioTile: {
    borderColor: colors.divider.dividerWhiteDiv,
    gap: 8,
  },
  defaultTile: {
    borderColor: colors.common.white,
  },
  descriptionTextWrapper: {
    color: colors.typography.onyx,
  },
  iconContainer: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_1,
    borderRadius: 12,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  selectedRadioTile: {
    borderColor: colors.primary.yaleBlue,
    gap: 8,
  },
  selectedTile: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.divider.dividerBlueDiv,
  },
  selectedTileIcon: {
    backgroundColor: colors.greenShades.matchRecCard,
  },
  textContainer: {
    flex: 1,
    gap: 4,
    justifyContent: 'center',
  },
  tileWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 12,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 12,
    overflow: 'hidden',
    padding: 12,
  },
  titleTextWrapper: {
    color: colors.typography.vampireBlack,
  },
});

export default styles;
