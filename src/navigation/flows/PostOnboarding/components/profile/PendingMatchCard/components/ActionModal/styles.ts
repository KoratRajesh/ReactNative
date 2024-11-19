import { dimensions } from '@foundation';
import { StyleSheet, Dimensions } from 'react-native';
const height = Dimensions.get('screen').height;
const styles = StyleSheet.create({
  btnWrapper: {
    alignItems: 'flex-end',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 32,
    paddingHorizontal: 32,
  },
  icon: { aspectRatio: 1, height: dimensions[20] },
  superbiveIcon: { aspectRatio: 1, height: dimensions[23] },
  wrapper: {
    bottom: 0,
    height: height * 0.3,
    justifyContent: 'flex-end',
    paddingBottom: 32,
    position: 'absolute',
    width: '100%',
  },
});

export { styles };
