import { borderRadii } from '@foundation';
import { StyleSheet } from 'react-native';

const BORDER_COLOR = '#051015';

const styles = StyleSheet.create({
  avatar1: {
    borderColor: BORDER_COLOR,
    borderRadius: borderRadii.full,
    borderWidth: 3,
  },
  avatar2: {
    borderColor: BORDER_COLOR,
    borderRadius: borderRadii.full,
    borderWidth: 3,
    marginLeft: -15,
    zIndex: 2,
  },
  avatarRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
});

export default styles;
