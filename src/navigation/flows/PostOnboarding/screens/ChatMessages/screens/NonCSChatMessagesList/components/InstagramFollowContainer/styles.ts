import { colors } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  followButton: {
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    marginRight: 4,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  imageWrapper: {
    height: 40,
    width: 40,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: 12,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    left: 20,
    paddingHorizontal: 12,
    paddingVertical: 12,
    width: Dimensions.get('screen').width - 40,
  },
});

export default styles;
