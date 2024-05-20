import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const EMPTY_COLOR = '#a0a0a1';
const PROGRESS_COLOR = '#0085FF';

const styles = StyleSheet.create({
  circle: {
    alignItems: 'center',
    borderWidth: 5,
    justifyContent: 'center',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  coverIndicator: {
    borderBottomColor: colors._newColors.common.transparent,
    borderLeftColor: EMPTY_COLOR,
    borderRightColor: colors._newColors.common.transparent,
    borderTopColor: EMPTY_COLOR,
    position: 'absolute',
  },
  firstIndicator: {
    borderBottomColor: colors._newColors.common.transparent,
    borderLeftColor: PROGRESS_COLOR,
    borderRightColor: colors._newColors.common.transparent,
    borderTopColor: PROGRESS_COLOR,
    position: 'absolute',
  },
  secondIndicator: {
    borderBottomColor: colors._newColors.common.transparent,
    borderLeftColor: PROGRESS_COLOR,
    borderRightColor: colors._newColors.common.transparent,
    borderTopColor: PROGRESS_COLOR,
    position: 'absolute',
  },
});

export default styles;
