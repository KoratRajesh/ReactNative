import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  claimSection: {
    backgroundColor: colors._newColors.others.blueL5,
    borderColor: colors._newColors.others.blueL3,
    borderRadius: dimensions[4],
    borderWidth: 1.2,
    flex: 1,
    flexDirection: 'column',
    gap: 8,
    marginHorizontal: 20,
    paddingBottom: 20,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  flatlist: {
    backgroundColor: colors._newColors.monoVariants.chillGrey_1,
    flex: 1,
    gap: dimensions[5],
    paddingBottom: dimensions[8],
    paddingLeft: 20,
    paddingRight: dimensions[5],
    paddingTop: dimensions[5],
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
    paddingTop: dimensions[2],
  },
});

export default styles;
