import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';

import { Props } from './types';

import { useUserDetailsMutation } from '@hooks';
import { IncognitoWrapper } from '@navigation/flows/Common';

const IncognitoScreen = ({ navigation }: Props) => {
  const { mutateAsync } = useUserDetailsMutation();
  const client = useQueryClient();
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };
  const onPressIncognito = () => {
    mutateAsync({
      incognitoStatus: true,
      isOnboarding: true,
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

    navigation.navigate('PhotoUpload', {
      incognitoStatus: true,
      showPicker: false,
    });
  };
  return (
    <IncognitoWrapper
      navigateToPrevScreen={navigateToPrevScreen}
      onPressIncognito={onPressIncognito}
    />
  );
};

export default IncognitoScreen;
