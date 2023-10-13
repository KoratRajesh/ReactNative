import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardWrapper: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.paleBlue,
    borderRadius: 12,
    gap: dimensions[4],
    justifyContent: 'center',
    padding: dimensions[5],
    top: 100,
    width: Dimensions.get('screen').width - 40,
  },
});

export default styles;
