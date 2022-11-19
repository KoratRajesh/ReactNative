import { gridSystem } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  contentWrapper: {
    alignItems: 'center',
    height: Dimensions.get('screen').height,
    width: Dimensions.get('screen').width,
  },
  innerWrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    width: '100%',
  },
  wrapper: {
    height: Dimensions.get('screen').height,
    position: 'relative',
  },
});

export default styles;
