import type { Props } from './types';
import { MemevibeWrapper } from '@navigation/flows/Common';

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
