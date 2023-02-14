import { StyleSheet } from 'react-native';
import { dimensions } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  bottomSheetContentWrapper: {
    paddingTop: dimensions[11],
    position: 'relative',
  },
  bottomSheetIndicatorTextWrapper: {
    alignItems: 'center',
    height: dimensions[10],
    justifyContent: 'center',
    position: 'absolute',
    top: dimensions[1],
    width: '100%',
  },
});

export default styles;
