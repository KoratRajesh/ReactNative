import { FlatList, View } from 'react-native';
import { ScreenFrame, Show, StyledText } from '@components';
import { useCommunityMessagesQuery, useUserDetailsQuery } from '@hooks';

import { CompositeScreenProps } from '@react-navigation/native';
import InputBox from '../InputBox';
import { InternalChatMessagesScreenStackParamList } from '../../../../types';
import { KeyboardAdjustableFrame } from '../../../../components';
import { Message } from '@types';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PostOnboardingFlowStackParamList } from '@navigation/flows/PostOnboarding/types';
import { VerificationContainer } from './components';
import { dimensions } from '@foundation';

const ChatInterface = ({
  navigation,
  chatroomId,
}: {
  navigation: CompositeScreenProps<
    NativeStackScreenProps<
      InternalChatMessagesScreenStackParamList,
      'CommunityChat'
    >,
    NativeStackScreenProps<PostOnboardingFlowStackParamList>
  >['navigation'];
  chatroomId: string;
}) => {
  const { data: verificationState } = useUserDetailsQuery({
    select: (data) => data.verificationState,
  });

  const { data } = useCommunityMessagesQuery({ chatroomId });

  const messages = data ? data.pages.flat(1) : [];

  const onPressVerification = () => {
    navigation.navigate('ProfileVerification', {
      screen: 'PoseVerificationInstructions',
    });
  };

  const renderItem = ({ item }: { item: Message; index: number }) => {
    return (
      <View>
        <StyledText>{item.messageId}</StyledText>
      </View>
    );
  };
  return (
    <ScreenFrame>
      <KeyboardAdjustableFrame>
        <FlatList
          inverted
          data={messages}
          renderItem={renderItem}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: 'flex-end',
            paddingBottom: 0,
            paddingTop: dimensions[3],
          }}
        />
        <Show
          when={verificationState === 'VERIFIED'}
          fallback={
            <VerificationContainer onPressVerification={onPressVerification} />
          }
        >
          <InputBox chatRoomId={chatroomId} />
        </Show>
      </KeyboardAdjustableFrame>
    </ScreenFrame>
  );
};

export default ChatInterface;
