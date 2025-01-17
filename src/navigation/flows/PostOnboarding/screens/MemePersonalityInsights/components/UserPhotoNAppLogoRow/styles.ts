import { borderRadii } from '@foundation';
import { StyleSheet } from 'react-native';

const BORDER_COLOR = '#051015';

const styles = StyleSheet.create({
  avatar1: {
    borderColor: BORDER_COLOR,
    borderRadius: borderRadii.full,
    borderWidth: 3,
    height: 63,
    width: 63,
    zIndex: 2,
  },
  avatar2: {
    borderRadius: borderRadii.full,
    height: 60,
    marginLeft: -15,
    width: 60,
  },
  avatarRow: {
    alignItems: 'center',
    flexDirection: 'row',
  },
});

export default styles;
