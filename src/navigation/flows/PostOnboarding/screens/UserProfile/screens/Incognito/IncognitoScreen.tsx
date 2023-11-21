import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BackWithShaftIcon, ScreenFrame, TopNavIconButton } from '@components';
import { useQueryClient } from '@providers';
import { dimensions } from '@foundation';
import { QueryKeyGenerator } from '@utils';
import { UserProfile } from '@types';

import styles from './styles';
import { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useUserDetailsMutation } from '@hooks';
import { IncognitoCard } from '@navigation/flows/Onboarding/screens/Incognito/components';

const IncognitoScreen = ({ navigation }: Props) => {
  const { mutateAsync } = useUserDetailsMutation();
  const client = useQueryClient();
  const { top } = useSafeAreaInsets();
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
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View style={[styles.backIcon, { top: top + 20 }]}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[5]} />}
            onPress={navigateToPrevScreen}
          />
        </View>
        <View>
          <IncognitoCard onPressIncognito={onPressIncognito} />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default IncognitoScreen;
