import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';
const DIVIDER_COLOR = '#A7CFEB';
const styles = StyleSheet.create({
  divider: {
    backgroundColor: DIVIDER_COLOR,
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
    backgroundColor: colors.cardColor,
    borderRadius: 12,
    gap: dimensions[3],
    marginHorizontal: 20,
    padding: 16,
    width: '100%',
  },
  poseImage: {
    backgroundColor: colors.white,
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
