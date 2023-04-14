import { View } from 'react-native';

import { Divider, StyledText } from '@components';
import AgeRange from '../AgeRange';
import GenderList from '../GenderList';
import DistanceRange from '../DistanceRange';

import styles from './styles';

const Form = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.genderSection}>
        <StyledText style={styles.title} variant="h3">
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
