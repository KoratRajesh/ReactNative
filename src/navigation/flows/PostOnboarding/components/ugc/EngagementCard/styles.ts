import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  badge: { height: 60, width: 72 },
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
