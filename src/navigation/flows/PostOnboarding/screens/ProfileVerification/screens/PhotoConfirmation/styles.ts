import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const styles = StyleSheet.create({
  bulletItem: {
    color: colors._newColors.typography.onyx,
    marginTop: dimensions[2],
  },
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    bottom: 0,
    left: 0,
    minHeight: dimensions[13],
    paddingBottom: 32,
    paddingHorizontal: dimensions[5],
    paddingTop: 16,
    position: 'absolute',
    right: 0,
  },
  header: {
    alignItems: 'flex-start',
    alignSelf: 'flex-start',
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
  wrapper: {
    alignItems: 'center',
    flexDirection: 'column',
    flex: 1,
    gap: dimensions[4],
    padding: dimensions[5],
  },
});

export default styles;
