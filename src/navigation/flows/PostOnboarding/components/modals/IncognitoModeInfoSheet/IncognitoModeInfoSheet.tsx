import styles from './styles';
import { Props } from './types';
import { View } from 'react-native';
import { PrimaryButton, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const IncognitoModeInfoSheet = ({
  source,
  onPress,
  incognitoStatus = false,
  showOffWarning = false,
  incognito_bought = true,
}: Props) => {
  const hasLogged = useRef(false);
  const callEvent = useCallback(
    (eventName: string) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.IncognitoModePopup,
        eventName,
        properties: {
          incognito_bought,
          incognito_mode: incognitoStatus ? 'on' : 'off',
          cta: showOffWarning
            ? 'Turn off incognito mode'
            : incognitoStatus
            ? 'Ok, got it'
            : 'Turn on incognito mode',
          source,
        },
      });
    },
    [incognitoStatus, incognito_bought, showOffWarning, source]
  );

  const { data: userMedia = [] } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  const imageUrl = useMemo(() => {
    return userMedia?.[0].photoUrl ?? '';
  }, [userMedia]);

  const onPressButton = () => {
    callEvent('Clicked');
    onPress();
  };

  useEffect(() => {
    if (hasLogged.current) return;
    callEvent('Appeared');
    hasLogged.current = true;
  }, [callEvent]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.imageWrapper}>
        <FastImage
          resizeMode="cover"
          source={{ uri: imageUrl }}
          style={styles.image}
        />
        <View style={styles.iconWrap}>
          <FastImage
            resizeMode="contain"
            source={require('@images/incognito/mask.webp')}
            style={styles.icon}
          />
        </View>
      </View>
      <View style={styles.headerWrapper}>
        <StyledText style={styles.header} variant="h3">
          {showOffWarning
            ? `Incognito Mode On`
            : 'Go incognito, browse privately'}
        </StyledText>
        <StyledText style={styles.subtitle} variant="b2-m">
          {showOffWarning
            ? `Your profile is hidden from everyone except people you already liked. Want more people to see your profile?`
            : `Your profile is private. Nobody can see your profile unless you like them first`}
        </StyledText>
      </View>
      <PrimaryButton
        size="lg"
        label={
          showOffWarning
            ? `Turn off Incognito Mode`
            : incognitoStatus
            ? 'Ok, got it'
            : 'Turn on Incognito Mode'
        }
        onPress={onPressButton}
      />
    </View>
  );
};

export default IncognitoModeInfoSheet;
