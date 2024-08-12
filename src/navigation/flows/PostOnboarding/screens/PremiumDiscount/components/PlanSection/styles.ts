import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  plansWrapper: {
    flexDirection: 'row',
    gap: dimensions[4],
    marginLeft: dimensions[5],
    marginRight: dimensions[5],
  },
  popularWrapper: { alignSelf: 'center', position: 'absolute', top: -6 },
  pricingWrapper: {
    gap: dimensions[4],
    paddingTop: dimensions[3],
  },
});

export default styles;
