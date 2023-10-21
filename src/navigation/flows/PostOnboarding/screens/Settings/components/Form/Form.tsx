import { View } from 'react-native';

import { Divider, StyledText } from '@components';

import GenderList from '../GenderList';
import DistanceRange from '../DistanceRange';

import styles from './styles';

import AgeRange from '../AgeRange';

const Form = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.genderSection}>
        <StyledText style={styles.title} variant="h4">
          I’m looking for . . .
        </StyledText>

        <GenderList />
      </View>
      <Divider />
      <AgeRange />

      <Divider />
      <DistanceRange />
    </View>
  );
};

export default Form;
