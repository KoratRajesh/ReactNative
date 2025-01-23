import { borderRadii } from '@foundation';
import { StyleSheet } from 'react-native';

const BORDER_COLOR = '#051015';

const styles = StyleSheet.create({
  avatar1: {
    borderColor: BORDER_COLOR,
    borderRadius: borderRadii.full,
    borderWidth: 3,
    zIndex: 2,
  },
  avatar2: {
    borderRadius: borderRadii.full,
    marginLeft: -15,
  },
  avatarRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
});

export default styles;
