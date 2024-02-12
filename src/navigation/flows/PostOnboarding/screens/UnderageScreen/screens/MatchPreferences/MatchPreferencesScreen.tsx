import type { Props } from './types';
import { MatchPreferencesWrapper } from '@navigation/flows/Common';

const MatchPreferencesScreen = ({ navigation }: Props) => {
  const submitHandler = () => {
    navigation.navigate('Incognito');
  };

  return <MatchPreferencesWrapper submitHandler={submitHandler} />;
};

export default MatchPreferencesScreen;
