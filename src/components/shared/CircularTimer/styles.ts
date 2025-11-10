import { borderRadii, colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  crossBtnWrap: {
    alignItems: 'center',
    aspectRatio: 1,
    borderColor: colors.common.transparent,
    borderRadius: borderRadii.full,
    borderWidth: 2,
    height: 32,
    justifyContent: 'center',
  },
  timerViewWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default styles;
