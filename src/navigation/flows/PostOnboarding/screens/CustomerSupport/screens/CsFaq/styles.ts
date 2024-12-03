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
    height: 116,
    padding: dimensions[4],
    width: (SCREEN_WIDTH - 56) / 2,
  },
  innerWrapper: {
    gap: dimensions[8],
  },
  listHeader: { gap: 32, marginTop: 24 },
  listStyles: {
    gap: 16,
    paddingBottom: 340, // height of header + padding
    paddingHorizontal: 20,
  },
  oddItem: {
    marginLeft: 16,
  },
  wrapper: { flex: 1 },
});

export default styles;
