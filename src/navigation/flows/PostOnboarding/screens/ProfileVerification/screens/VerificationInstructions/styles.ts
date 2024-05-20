import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bulletItem: {
    color: colors._newColors.typography.onyx,
    marginTop: dimensions[2],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  instructionImage: {
    borderTopRightRadius: borderRadii['sm'],
    height: dimensions[15],
    position: 'absolute',
    right: -7,
    top: 2,
    width: dimensions[14],
  },
  instructionWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii['sm'],
    marginTop: dimensions[2],
    padding: dimensions[4],
    width: '100%',
  },
  videoImageWrapper: {
    borderRadius: borderRadii['sm'],
    bottom: 0,
    flex: 1,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  videoWrapper: {
    alignContent: 'center',
    borderRadius: borderRadii['sm'],

    flex: 1,
    width: '100%',
  },
  wrapper: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    flex: 1,
    gap: dimensions[3],
    padding: dimensions[5],
  },
});

export default styles;
