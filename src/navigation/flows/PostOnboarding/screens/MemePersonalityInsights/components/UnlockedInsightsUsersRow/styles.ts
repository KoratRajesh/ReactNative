import { borderRadii, borderWidths, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  avatar: {
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    height: dimensions[5],
  },
  avatarRow: {
    flexDirection: 'row',
  },
  unlockedInfo: {
    alignItems: 'center',
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[1],
    marginRight: 'auto',
    paddingHorizontal: dimensions[1.5],
    paddingVertical: dimensions[1],
  },
});

export default styles;
