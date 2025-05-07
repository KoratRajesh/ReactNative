import { borderRadii, colors, dimensions, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    height: stroke['md'],
  },
  engagementTitle: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  iconStateWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
  },
  lableText: { color: colors.typography.onyx },
  sepratorView: {
    backgroundColor: colors.divider.dividerWhiteDiv,
    width: 1.2,
  },
  shareIcon: { top: 2 },
  statsDetailsWrap: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[2],
  },
  statsInsideWrap: {
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderRadius: borderRadii.md,
    gap: dimensions[3],
    padding: dimensions[3],
  },
  statsValueText: {
    color: colors.primary.blueShadesBlue_3,
  },
  statsValuesView: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  statsWrap: {
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[8],
  },
  usersReached: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
  },
});

export default styles;
