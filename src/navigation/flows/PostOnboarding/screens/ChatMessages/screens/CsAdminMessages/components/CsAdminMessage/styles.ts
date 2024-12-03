import { colors } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  link: {
    borderTopColor: colors.divider.dividerBlueDiv,
    borderTopWidth: 1,
    color: colors.primary.yaleBlue,
    marginTop: 8,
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
