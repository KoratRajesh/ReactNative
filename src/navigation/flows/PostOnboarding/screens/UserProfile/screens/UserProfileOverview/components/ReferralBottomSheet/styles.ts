import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  claimSection: {
    backgroundColor: colors.blueL5,
    borderColor: colors.black,
    borderRadius: dimensions[4],
    elevation: 5,
    flex: 1,
    flexDirection: 'column',
    gap: 8,
    marginHorizontal: 20,
    paddingBottom: 20,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'column',
    gap: 12,
    paddingHorizontal: 20,
  },
  wrapper: {
    flexDirection: 'column',
    gap: 24,
    paddingTop: 20,
  },
});

export default styles;
