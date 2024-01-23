import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  badge: { height: 62, width: 62 },
  engagementView: { flexDirection: 'row', gap: dimensions[3] },
  metricCard: {
    alignItems: 'center',
    borderRadius: dimensions[2],
    flexDirection: 'column',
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
});

export { styles };
