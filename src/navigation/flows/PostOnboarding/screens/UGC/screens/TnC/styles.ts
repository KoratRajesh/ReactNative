import { dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    // marginBottom: 32,
    minHeight: dimensions[13],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  flatlistContainer: {
    flex: 1,
    gap: dimensions[4],
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: dimensions[3],
  },
  headerText: {
    textAlign: 'center',
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 0.8333,
    height: dimensions[24],
  },
  innerWrapper: {
    flex: 1,
    gap: 20,
    paddingBottom: 20,
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
});

export { styles };
