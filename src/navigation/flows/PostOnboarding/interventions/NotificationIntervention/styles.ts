import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrap: {
    width: '100%',
  },
  headerTetx: {
    textAlign: 'center',
  },
  image: {
    height: 270,
    width: '100%',
  },
  wrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.common.white,
    flexDirection: 'column',
    gap: dimensions[6],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
