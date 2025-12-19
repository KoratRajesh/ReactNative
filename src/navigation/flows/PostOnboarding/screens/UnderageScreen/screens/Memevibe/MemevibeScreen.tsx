import { MemevibeWrapper } from '@navigation/flows/Common';
import type { Props } from './types';

const MemeVibeScreen = ({ navigation }: Props) => {
  const navigateToLanguageScreen = () => {
    navigation.navigate('MemeLanguage');
  };
  return (
    <MemevibeWrapper
      flow="underage"
      navigateToLanguageScreen={navigateToLanguageScreen}
    />
  );
};

export default MemeVibeScreen;
