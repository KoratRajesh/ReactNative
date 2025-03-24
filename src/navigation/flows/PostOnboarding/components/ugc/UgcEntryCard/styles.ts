import { colors, dimensions, newColors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  badge: { height: dimensions[15], width: dimensions[15] },
  createYourHandle: {
    color: colors.primary.yaleBlue,
  },
  createYourHandleWrap: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    paddingVertical: dimensions[3],
  },
  engagementView: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[4],
  },
  infoMemeGap: {
    gap: dimensions[2],
  },
  infoSubtitle: { marginRight: dimensions[7] },
  infoText: {
    flex: 1,
    gap: dimensions[1],
  },
  infoTitle: { flex: 1 },
  metricCard: {
    alignItems: 'center',
    backgroundColor: newColors.background.backgroundWhite,
    borderColor: newColors.divider.dividerWhiteDiv,
    borderRadius: dimensions[2],
    borderWidth: 1.2,
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
    padding: dimensions[2],
  },
  metricCardView: {
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
  },
  nextButton: {
    transform: [{ scaleX: -1 }],
  },
  titleRow: {
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'space-between',
  },
});

export { styles };
