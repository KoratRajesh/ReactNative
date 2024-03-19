import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';

import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useUserDetailsMutation } from '@hooks';
import { IncognitoWrapper } from '@navigation/flows/Common';

const IncognitoScreen = ({ navigation }: Props) => {
  const { mutateAsync } = useUserDetailsMutation();
  const client = useQueryClient();
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) navigation.goBack();
    AnalyticsManager.logEvent({
      eventName: 'Back button',
      eventType: EventEnum.EditProfileIncognito,
    });
  };
  const onPressIncognito = () => {
    AnalyticsManager.logEvent({
      eventName: 'Turn On Button',
      eventType: EventEnum.EditProfileIncognito,
    });

    mutateAsync({
      incognitoStatus: true,
    });

    client.setQueryData(
      QueryKeyGenerator.SelfUser(),
      (oldData: UserProfile) => {
        return {
          ...oldData,
          incognitoStatus: true,
        };
      }
    );

    navigation.navigate('UserProfileEdit', { incognitoStatus: true });
  };
  return (
    <IncognitoWrapper
      navigateToPrevScreen={navigateToPrevScreen}
      onPressIncognito={onPressIncognito}
    />
  );
};

export default IncognitoScreen;
