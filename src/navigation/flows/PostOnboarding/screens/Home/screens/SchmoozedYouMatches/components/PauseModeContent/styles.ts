import { colors } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';
const styles = StyleSheet.create({
  gradientWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    height: Dimensions.get('screen').height - 200,
    justifyContent: 'center',
    paddingHorizontal: 20,
    width: Dimensions.get('screen').width,
  },
  iconWrapper: {
    alignSelf: 'center',
    backgroundColor: colors.brightYellow,
    borderRadius: 22,
    height: 44,
    padding: 12,
    width: 44,
  },
  wrapper: {
    alignContent: 'center',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    position: 'absolute',
    top: 100,
  },
});

export default styles;
