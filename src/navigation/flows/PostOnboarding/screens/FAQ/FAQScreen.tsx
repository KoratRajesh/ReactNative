import { useFetchInitData } from '@hooks';
import type { Props } from './types';

import { FaqWrapper } from '../../components';

const FAQScreen = ({ navigation }: Props) => {
  const { data: faqList } = useFetchInitData({
    select: (data) => data.faqList,
  });

  const navigateToCSChat = () => {
    navigation.navigate('CustomerSupport', { screen: 'CsFaq' });
  };
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <FaqWrapper
      faqList={faqList ?? []}
      navigateToPrevScreen={navigateToPrevScreen}
      screen="settings"
      sendCSMEssage={navigateToCSChat}
    />
  );
};

export default FAQScreen;
