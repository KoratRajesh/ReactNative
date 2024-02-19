import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  dodge: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  infoIcon: {
    marginLeft: 'auto',
    padding: 2,
    transform: [{ scaleY: -1 }],
  },
  infoWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  innerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  metrics: { gap: dimensions[2] },
  metricsWrapper: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  propertyWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
});

export { styles };
