import { View } from 'react-native';

import { Divider, Show, StyledText } from '@components';

import GenderList from '../GenderList';
import DistanceRange from '../DistanceRange';

import styles from './styles';

import AgeRange from '../AgeRange';
import PauseCard from '../PauseCard';
import { useFetchInitData } from '@hooks';

const Form = () => {
  const { data } = useFetchInitData();
  return (
    <View style={styles.wrapper}>
      <PauseCard />
      <View style={styles.genderSection}>
        <StyledText style={styles.title} variant="h4">
          I’m looking for...
        </StyledText>

        <GenderList />
      </View>
      <Divider />
      <AgeRange />
      <Show when={data?.showDistanceSlider ?? false}>
        <Divider />
      </Show>
      <Show when={data?.showDistanceSlider ?? false}>
        <DistanceRange />
      </Show>
    </View>
  );
};

export default Form;
