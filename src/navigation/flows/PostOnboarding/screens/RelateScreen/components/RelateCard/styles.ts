import { borderRadii, colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: {
    aspectRatio: 1.15,
    borderTopLeftRadius: dimensions[5],
    borderTopRightRadius: dimensions[5],
    width: '100%',
  },
  innerWrapper: {
    gap: dimensions[5],
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[6],
  },
  pressablePlay: {
    aspectRatio: 1,
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii.full,
    elevation: 12,
    height: dimensions[11],
    justifyContent: 'center',
    left: Dimensions.get('screen').width / 1.95 - dimensions[11],
    position: 'absolute',
    shadowColor: colors._newColors.common.black,
    shadowOffset: { height: 0, width: 0 },
    shadowOpacity: 0.3,
    zIndex: 1,
  },
  wrapper: {
    alignSelf: 'center',
    backgroundColor: colors._newColors.others.paleBlue,
    borderRadius: dimensions[5],
    overflow: 'hidden',
    width: '100%',
  },
});

export default styles;
