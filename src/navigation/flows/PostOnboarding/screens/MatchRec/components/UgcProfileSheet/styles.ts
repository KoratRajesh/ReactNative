import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const BG_COLOR = '#063947';

const styles = StyleSheet.create({
  leaves: {
    height: dimensions[5],
    width: dimensions[2],
  },
  metricCard: {
    alignItems: 'center',
    backgroundColor: BG_COLOR,
    borderRadius: dimensions[2],
    flexDirection: 'column',
    flex: 1,
    gap: dimensions[1],
    padding: dimensions[2],
  },
  titleView: { flexDirection: 'row', justifyContent: 'center' },
});

export { styles };
