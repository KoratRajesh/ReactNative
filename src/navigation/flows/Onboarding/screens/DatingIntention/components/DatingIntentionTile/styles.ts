import { StyleSheet } from 'react-native';
import { colors } from '@foundation';

const styles = StyleSheet.create({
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
  selectedTile: {
    backgroundColor: colors.background.tidalGreen,
    borderColor: colors.divider.dividerBlueDiv,
  },
  textContainer: {
    flex: 1,
    gap: 4,
    justifyContent: 'center',
  },
  tileWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.common.white,
    borderRadius: 12,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
    overflow: 'hidden',
    paddingHorizontal: 12,
    paddingVertical: 16,
  },
  titleTextWrapper: {
    color: colors.typography.vampireBlack,
  },
});

export default styles;
