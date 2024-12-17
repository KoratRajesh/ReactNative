import type { Props } from './types';
import { MatchPreferencesWrapper } from '@navigation/flows/Common';

const MatchPreferencesScreen = ({ navigation }: Props) => {
  const submitHandler = () => {
    navigation.navigate('DatingIntention');
  };

  return (
    <MatchPreferencesWrapper flow="onboarding" submitHandler={submitHandler} />
  );
};

export default MatchPreferencesScreen;
