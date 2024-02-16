import type { Props } from './types';
import { MemeLanguageWrapper } from '@navigation/flows/Common';

const MemeLanguageScreen = ({ navigation }: Props) => {
  const onMutateSuccess = () => {
    navigation.navigate('ProfileEdit');
  };
  return <MemeLanguageWrapper onMutateSuccess={onMutateSuccess} />;
};

export default MemeLanguageScreen;
