import type { Props } from './types';
import { MemeLanguageWrapper } from '@navigation/flows/Common';

const MemeLanguageScreen = ({ navigation }: Props) => {
  const onMutateSuccess = () => {
    navigation.navigate('MemePreferenceResults');
  };
  return (
    <MemeLanguageWrapper flow="onboarding" onMutateSuccess={onMutateSuccess} />
  );
};

export default MemeLanguageScreen;
