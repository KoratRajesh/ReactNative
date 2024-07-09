import { StyleSheet } from 'react-native';
import { colors } from '@foundation';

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
  innerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-between',
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: 12,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: 8,
    marginHorizontal: 20,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
});

export default styles;
