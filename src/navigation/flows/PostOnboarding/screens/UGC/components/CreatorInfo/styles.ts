import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  dodge: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  metrics: { gap: dimensions[2] },
  metricsWrapper: { gap: dimensions[2] },
  propertyWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
});

export { styles };
