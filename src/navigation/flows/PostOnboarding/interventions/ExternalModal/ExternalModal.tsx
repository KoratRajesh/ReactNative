import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';

import { useNavigation } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';

import { convertBase100ToHex } from '@utils';
import { Dimensions, Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { PostOnboardingFlowStackParamList } from '../../types';
import styles from './styles';

type NavProps = NativeStackScreenProps<PostOnboardingFlowStackParamList>;

type NavigationProp = NavProps['navigation'];
const ExternalModal = ({
  data,
  onDismiss,
}: {
  data: {
    body: string;
    title: string;
    chatroomId: string;
    photoUrl: string;
    showModal: boolean;
  };
  onDismiss: () => void;
}) => {
  const navigation = useNavigation<NavigationProp>();
  return (
    <Pressable
      style={{
        flex: 1,
        backgroundColor:
          colors._newColors.common.black + convertBase100ToHex(60),
      }}
      onPress={() => {
        onDismiss();
      }}
    >
      <View
        style={{
          width: Dimensions.get('screen').width - 40,
          borderRadius: 20,
          gap: 12,
          padding: 16,
          backgroundColor: colors._newColors.common.white,
          left: 20,
          bottom: 40,
          position: 'absolute',
          alignItems: 'center',
        }}
      >
        <View
          style={{
            marginTop: 12,
            flexDirection: 'row',
          }}
        >
          <FastImage
            style={styles.userImage}
            source={{
              uri: data.photoUrl,
            }}
          />
        </View>
        <StyledText
          variant="h3"
          style={{
            textAlign: 'center',
            marginTop: 12,
          }}
        >
          {data.title}
        </StyledText>
        <StyledText
          style={{
            textAlign: 'center',
          }}
        >
          <StyledText
            variant="b1-m"
            style={{
              color: colors._newColors.typography.onyx,

              //  textAlign: 'center',
            }}
          >
            {`${data.body} `}
          </StyledText>
        </StyledText>
        <View
          style={{
            width: '100%',
            marginBottom: 8,
            marginTop: 12,
          }}
        >
          <BaseButton
            label="Start Chatting"
            size="lg"
            icon={
              <FastImage
                source={require('@images/common/chat-icon-white.webp')}
                style={{
                  height: 20,
                  width: 20,
                }}
              />
            }
            onPress={() => {
              onDismiss();

              navigation.navigate('ChatMessages', {
                screen: 'NonCSChatMessagesList',
                params: {
                  chatRoomId: data?.chatroomId ?? '',
                  lastMessage: null,
                },
              });
            }}
          />
        </View>
      </View>
    </Pressable>
  );
};

export default ExternalModal;
