import { colors } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const BUTTON_BG_COLOR = '#0D476E';

const styles = StyleSheet.create({
  followButton: {
    backgroundColor: BUTTON_BG_COLOR,
    borderRadius: 8,
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    position: 'relative',
  },
  imageWrapper: {
    height: 40,
    width: 40,
  },
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 8,
    height: 64,
    left: 20,
    paddingHorizontal: 12,
    width: Dimensions.get('screen').width - 40,
  },
});

export default styles;
