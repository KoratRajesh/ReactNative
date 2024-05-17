import { useContext } from 'react';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { Divider, StyledText, TextButton } from '@components';
import { useUserDetailsMutation } from '@hooks';
import { colors } from '@foundation';

import styles from './styles';
import { IncognitoModalSetterContext } from '../../providers';
import { AnalyticsManager, EventEnum } from '@managers';

const IncognitoInfoCard = () => {
  const { mutateAsync } = useUserDetailsMutation();
  const setIncognitoModalState = useContext(IncognitoModalSetterContext);

  const onPressOffIncognito = async () => {
    await mutateAsync({ incognitoStatus: false });
    if (setIncognitoModalState) setIncognitoModalState(true);
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Turn Off Incognito',
      properties: { selected_from: 'top_prompt' },
    });
  };
  return (
    <View style={styles.wrapper}>
      <View style={styles.topView}>
        <FastImage
          resizeMode="contain"
          source={require('@images/incognito/incognito.webp')}
          style={styles.image}
        />
        <View style={styles.textView}>
          <StyledText variant="h4">{`You've gone incognito`}</StyledText>
          <StyledText style={styles.metaText} variant="b2-m">
            You have some pending likes. Others cannot Schmooze you first.
          </StyledText>
        </View>
      </View>
      <Divider color={colors._newColors.divider.dividerBlueDiv} />
      <View style={styles.incognitoText}>
        <TextButton
          icon={null}
          label="Turn off incognito"
          onPress={onPressOffIncognito}
        />
      </View>
    </View>
  );
};

export default IncognitoInfoCard;
