import { StyleSheet, Dimensions } from 'react-native';
import { colors, dimensions } from '@foundation';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const styles = StyleSheet.create({
  faqItem: {
    alignSelf: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[3],
    borderWidth: 1.2,
    gap: dimensions[3],
    height: 102,
    marginHorizontal: 16,
    padding: dimensions[4],
    width: SCREEN_WIDTH / 2 - 40,
  },
  innerWrapper: {
    gap: dimensions[8],
  },
  wrapper: { flex: 1, gap: dimensions[6] },
});

export default styles;
