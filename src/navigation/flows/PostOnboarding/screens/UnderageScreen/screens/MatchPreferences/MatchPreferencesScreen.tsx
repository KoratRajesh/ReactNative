import { MatchPreferencesWrapper } from '@navigation/flows/Common';
import type { Props } from './types';

const MatchPreferencesScreen = ({ navigation }: Props) => {
  const submitHandler = () => {
    navigation.navigate('Memevibe');
  };
  return (
    <MatchPreferencesWrapper flow="underage" submitHandler={submitHandler} />
  );
};

export default MatchPreferencesScreen;
