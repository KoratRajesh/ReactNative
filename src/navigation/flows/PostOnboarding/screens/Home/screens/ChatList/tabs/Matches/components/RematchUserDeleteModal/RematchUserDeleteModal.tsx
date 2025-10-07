import { View, Pressable } from 'react-native';
import { CrossIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { Props } from './types';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { useEffect, useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const RematchUserDeleteDialog = ({ onDismiss, name }: Props) => {
  const deleteInfo = `${name} deleted the account, but you can still use rematch to text other expired matches`;

  const callEvent = useRef(false);
  useEffect(() => {
    if (callEvent.current) return;
    callEvent.current = true;
    AnalyticsManager.logEvent({
      eventType: EventEnum.RematchPopup,
      eventName: 'Expired Match Appeared',
    });
  }, []);

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onDismiss} />
      <View style={styles.innerWrapper}>
        <Pressable style={styles.closeButton} onPress={onDismiss}>
          <CrossIcon
            color={colors.primary.yaleBlue}
            size={24}
            strokeWidth={1.2}
          />
        </Pressable>
        <View style={styles.footer}>
          <View style={styles.userInfoView}>
            <FastImage
              resizeMode="contain"
              source={require('@images/meme-swipe-screen/contact-icon.webp')}
              style={styles.userView}
            />
            <View style={styles.userInfo}>
              <StyledText variant="h4">{name}</StyledText>
              <StyledText style={styles.leftText} variant="b2">
                ...left the chat
              </StyledText>
            </View>
          </View>
          <StyledText style={styles.infoText}>{deleteInfo}</StyledText>
        </View>
      </View>
    </View>
  );
};

export default RematchUserDeleteDialog;
