import { Show, StyledText, CrossIcon } from '@components';
import { colors } from '@foundation';
import { useFetchInitData, useInitDataMutation } from '@hooks';
// import { AnalyticsManager, EventEnum } from '@managers';
import { Pressable } from 'react-native';

import FastImage from '@d11/react-native-fast-image';

import styles from './styles';

const SchmoozeSafetyBox = ({ navigateToCsChatroom }) => {
  const { mutate: initMutate } = useInitDataMutation();
  const onPressSafetyInfoClose = () => {
    initMutate({
      hasClosedChatroomSafety: true,
    });
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.Chatroom,
    //   eventName: 'Closed safety box',
    // });
  };

  const { data: hasClosedChatroomSafety } = useFetchInitData({
    select: (data) => data.userAppConfig.hasClosedChatroomSafety,
    notifyOnChangeProps: ['data'],
  });

  const onPressSafetyBox = () => {
    initMutate({
      hasClosedChatroomSafety: true,
    });
    navigateToCsChatroom();
  };
  return (
    <Show when={!hasClosedChatroomSafety}>
      <Pressable style={styles.wrapper} onPress={onPressSafetyBox}>
        <FastImage
          resizeMode="contain"
          source={require('@images/common/safety-badge.webp')}
          style={styles.safetyImageWrapper}
        />
        <StyledText
          variant="c1-m"
          style={{
            flexWrap: 'wrap',
            flex: 1,
          }}
        >
          We care about your safety on Schmooze.
          <StyledText
            variant="c1-m"
            style={{
              color: colors.primary.yaleBlue,
            }}
          >{` Contact us `}</StyledText>
          whenever you want to report anything that makes you feel unsafe
        </StyledText>
        <Pressable
          style={{
            paddingVertical: 8,
            paddingRight: 8,
            right: -4,
          }}
          onPress={onPressSafetyInfoClose}
        >
          <CrossIcon color={colors.primary.yaleBlue} size={20} />
        </Pressable>
      </Pressable>
    </Show>
  );
};

export default SchmoozeSafetyBox;
