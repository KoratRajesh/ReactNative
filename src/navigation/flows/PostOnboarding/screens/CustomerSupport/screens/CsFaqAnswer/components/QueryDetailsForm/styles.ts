import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  arrowIcon: { transform: [{ rotate: '90deg' }] },
  emptyState: {
    gap: dimensions[7],
  },
  issueText: {
    color: colors.primary.yaleBlue,
  },
  moreInfoContainer: {
    gap: dimensions[4],
  },
  queryRelationContainer: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[3],
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
    padding: dimensions[3],
  },
});

export default styles;
