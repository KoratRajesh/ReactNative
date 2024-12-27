import { borderRadii, colors } from '@foundation';
import { StyleSheet, Dimensions } from 'react-native';
const screenWidth = Dimensions.get('window').width;
const styles = StyleSheet.create({
  desc: {
    color: colors.typography.onyx,
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    overflow: 'hidden',
    width: 120,
  },
  notifText: {
    flex: 1,
  },
  notifTile: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 8,
    flexDirection: 'row',
    gap: 12,
    padding: 8,
  },
  notifTitleWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    flex: 1,
    gap: 4,
  },
  offlineIcon: {
    aspectRatio: 1,
    bottom: 0,
    height: 32,
    left: (screenWidth - 40) / 2 + 12,
    position: 'absolute',
  },
  text: {
    textAlign: 'center',
  },
  textWrapper: {
    gap: 12,
  },
  wrapper: {
    gap: 20,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
});

export default styles;
