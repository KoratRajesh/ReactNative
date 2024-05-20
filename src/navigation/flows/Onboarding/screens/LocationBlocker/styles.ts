import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: dimensions[25],
  },
  innerWrapper: {
    backgroundColor: colors._newColors.others.paleBlue,
    borderRadius: dimensions[4],
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  platform: {
    aspectRatio: 1,
    height: 40,
    marginRight: 16,
  },
  platformList: {
    alignSelf: 'center',
    flexDirection: 'row',
  },
  section: {
    gap: dimensions[3],
  },
  text: {
    textAlign: 'center',
  },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
