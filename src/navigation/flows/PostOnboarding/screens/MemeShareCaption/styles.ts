import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  backButton: {
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: 1,
    padding: dimensions[2],
  },
  chatInputWrapper: {
    backgroundColor: colors.common.black,
    paddingHorizontal: 8,
    paddingTop: 8,
    width: '100%',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    height: 48,
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  inputRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  mainImage: {
    flex: 1,
  },
  selectedNames: {
    color: colors.typography.tDisabled,
    marginTop: 8,
    paddingHorizontal: 12,
  },
  sendIcon: {
    aspectRatio: 1,
    height: dimensions[6],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
