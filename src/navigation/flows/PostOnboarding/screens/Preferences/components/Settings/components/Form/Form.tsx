import { View } from 'react-native';

import { Divider, Show, StyledText } from '@components';

import GenderList from '../GenderList';
import DistanceRange from '../DistanceRange';

import styles from './styles';

import AgeRange from '../AgeRange';
import PauseCard from '../PauseCard';
import { useFetchInitData } from '@hooks';
import { colors } from '@foundation';

const Form = ({ onChangeData, setSwipeEnabled }) => {
  const { data } = useFetchInitData();
  return (
    <View style={styles.wrapper}>
      <PauseCard />
      <View style={styles.genderSection}>
        <StyledText style={styles.title} variant="h4">
          I’m looking for...
        </StyledText>

        <GenderList onChangeData={onChangeData} />
      </View>
      <Divider color={colors.divider.dividerWhiteDiv} />
      <AgeRange setSwipeEnabled={setSwipeEnabled} onChangeData={onChangeData} />
      <Show when={data?.showDistanceSlider ?? false}>
        <Divider color={colors.divider.dividerWhiteDiv} />
      </Show>
      <Show when={data?.showDistanceSlider ?? false}>
        <DistanceRange
          setSwipeEnabled={setSwipeEnabled}
          onChangeData={onChangeData}
        />
      </Show>
    </View>
  );
};

export default Form;
