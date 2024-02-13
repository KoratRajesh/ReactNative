import type { Props } from './types';
import { MemeLanguageWrapper } from '@navigation/flows/Common';

const MemeLanguageScreen = ({ navigation }: Props) => {
  const onMutateSuccess = () => {
    navigation.navigate('Incognito');
  };
  return <MemeLanguageWrapper onMutateSuccess={onMutateSuccess} />;
};

export default MemeLanguageScreen;
