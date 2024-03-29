import { dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  fallbackWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  innerWrapper: {
    flex: 1,
    marginLeft: dimensions[1],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
  },
});

export { styles };
