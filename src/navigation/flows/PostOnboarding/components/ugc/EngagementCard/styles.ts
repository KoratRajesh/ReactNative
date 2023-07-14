import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  badge: { aspectRatio: 6 / 5, height: dimensions[15] },
  engagementView: { flexDirection: 'row', gap: dimensions[3] },
  metricCard: {
    alignItems: 'center',
    borderRadius: dimensions[2],
    flexDirection: 'column',
    flex: 1,
    gap: dimensions[1],
    padding: dimensions[2],
  },
  metricCardView: {
    flexDirection: 'row',
    flex: 1,
    gap: dimensions[2],
  },
});

export { styles };
