import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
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
  divider: {
    backgroundColor: colors._newColors.divider.dividerWhiteDiv,
    height: 1.2,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'center',
  },
  instructionBox: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: 12,
    gap: dimensions[3],
    marginHorizontal: 20,
    padding: 16,
    width: '100%',
  },
  poseImage: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: 12,
    height: 300,
    width: 225,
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
