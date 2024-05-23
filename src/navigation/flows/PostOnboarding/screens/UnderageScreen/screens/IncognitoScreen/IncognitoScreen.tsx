import { useUserDetailsMutation } from '@hooks';

import { IncognitoWrapper } from '@navigation/flows/Common';
import { useQueryClient } from '@providers';
import { UserProfile } from '@types';
import { QueryKeyGenerator } from '@utils';

import { Props } from './types';

const IncognitoScreen = ({ navigation }: Props) => {
  const { mutateAsync } = useUserDetailsMutation();
  const client = useQueryClient();
  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) navigation.goBack();
  };
  const onPressIncognito = () => {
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

    // navigation.navigate('PhotoUpload', { incognitoStatus: true });
  };
  return (
    <IncognitoWrapper
      navigateToPrevScreen={navigateToPrevScreen}
      onPressIncognito={onPressIncognito}
    />
  );
};

export default IncognitoScreen;
