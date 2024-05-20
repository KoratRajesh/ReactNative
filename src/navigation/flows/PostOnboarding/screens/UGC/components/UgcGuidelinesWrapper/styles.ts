import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    gap: 16,
    paddingBottom: 32,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  gif: { borderRadius: 12, height: dimensions[60] },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: dimensions[3],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  headerText: {
    textAlign: 'center',
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 0.8333,
    height: dimensions[15],
  },
  innerWrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingBottom: 20,
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  wrapper: {
    flex: 1,
  },
});

export { styles };
