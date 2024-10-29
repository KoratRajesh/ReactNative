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
  ticketImage: {
    aspectRatio: 1,
    height: dimensions[6],
  },
  ticketStatusText: {
    alignItems: 'center',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  ticketStatusWrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: dimensions[3],
    marginHorizontal: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  wrapper: { flex: 1, gap: dimensions[6] },
});

export default styles;
