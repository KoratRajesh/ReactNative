import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  countWrapper: {
    backgroundColor: colors.greenShades.matchRecCard,
    borderRadius: 9999,
    padding: 4,
  },
  giftIcon: { aspectRatio: 1, height: 44 },
  giftsWrapper: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    gap: dimensions[3],
    paddingBottom: dimensions[3],
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: 20,
    gap: 20,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  plan: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: dimensions[3],
    borderWidth: 1.2,
    gap: dimensions[2],
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[3],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
