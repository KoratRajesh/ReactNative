import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  button: { marginTop: 8 },
  divider: {
    backgroundColor: colors.greenShades.greenDull2,
    height: 1,
    width: '100%',
  },
  link: {
    color: colors.primary.yaleBlue,
    paddingTop: 8,
    textAlign: 'center',
  },
  messageMedia: { aspectRatio: 3 / 4, borderRadius: 12, width: '100%' },
  playIcon: { aspectRatio: 1, width: 40 },
  playIconWrapper: {
    left: '45%',
    position: 'absolute',
    top: '45%',
  },
});

export default styles;
