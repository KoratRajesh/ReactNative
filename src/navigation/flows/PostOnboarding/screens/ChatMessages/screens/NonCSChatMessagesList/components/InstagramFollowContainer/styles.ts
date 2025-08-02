import { StyleSheet } from 'react-native';
import { colors, dimensions } from '@foundation';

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
    aspectRatio: 1,
    height: dimensions[8],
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
    gap: dimensions[2],
    marginHorizontal: 20,
    padding: dimensions[3],
  },
});

export default styles;
