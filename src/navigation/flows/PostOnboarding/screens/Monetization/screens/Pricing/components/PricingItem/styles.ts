import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  freeCardWrapper: {
    gap: dimensions[6],
    marginTop: dimensions[2],
  },
  header: {
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
  },
  innerWrapper: {
    gap: dimensions[4],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[6],
  },
  inviteWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.chillGrey1,
    borderRadius: 12,
    gap: 12,
    padding: 16,
    width: '100%',
  },
  pricingWrapper: {
    backgroundColor: colors.white,
    gap: dimensions[4],
  },
  titleView: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[6],
    paddingBottom: dimensions[3],
  },
});

export default styles;
