import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  gif: {
    aspectRatio: 2,
    borderRadius: dimensions[4],
    width: '100%',
  },
  lock: {
    alignItems: 'center',
    alignSelf: 'center',
    aspectRatio: 1,
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii.full,
    justifyContent: 'center',
    position: 'absolute',
    top: -dimensions[6],
    width: dimensions[12],
  },
  textView: {
    flexDirection: 'column',
    gap: dimensions[1],
    marginTop: dimensions[3],
  },
  topSection: {
    backgroundColor: colors._newColors.others.blueL5,
    borderRadius: dimensions[5],
    flexDirection: 'column',
    gap: dimensions[4],
    paddingHorizontal: dimensions[4],
    padding: dimensions[4],
  },
  wrapper: {
    flex: 1,
    marginBottom: 20,
    marginTop: 60,
  },
});

export default styles;
