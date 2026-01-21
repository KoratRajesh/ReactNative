import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomSheetBodyWrapper: {
    position: 'relative',
    width: '100%',
  },
  buttonContainer: {
    alignItems: 'flex-end',
  },
  insideContent: {
    gap: dimensions[6],
    width: '100%',
  },
  wrapper: {
    gap: dimensions[4],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
