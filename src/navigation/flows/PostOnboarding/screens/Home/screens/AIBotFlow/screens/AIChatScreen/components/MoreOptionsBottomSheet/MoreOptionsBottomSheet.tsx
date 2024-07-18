import { DeleteIcon, Show, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { colors, stroke } from '@foundation';

import FastImage from 'react-native-fast-image';

const MoreOptionsBottomSheet = ({
  onPressChangePersona,
  clearChat,
  botType,
}) => {
  return (
    <View
      style={{
        padding: 20,
        gap: 12,
      }}
    >
      <Show when={botType != 'cupid'}>
        <OptionTile
          text={'Change persona'}
          icon={
            <FastImage
              source={require('@images/ai-bot-screen/persona-icon.webp')}
              style={{
                height: 16,
                width: 16,
              }}
            />
          }
          onPress={onPressChangePersona}
        />
      </Show>
      <Show when={botType != 'cupid'}>
        <View
          style={{
            backgroundColor: colors.divider.dividerWhiteDiv,
            width: '100%',
            height: stroke['md'],
          }}
        />
      </Show>
      <OptionTile
        text={'Clear all chats'}
        icon={
          <DeleteIcon
            color={colors.primary.yaleBlue}
            size={18}
            strokeWidth={2}
          />
        }
        onPress={clearChat}
      />
    </View>
  );
};

const OptionTile = ({ onPress, icon, text }) => {
  return (
    <Pressable
      style={{
        flexDirection: 'row',
        gap: 8,
      }}
      onPress={onPress}
    >
      {icon}
      <StyledText
        style={{
          color: colors.typography.vampireBlack,
        }}
      >
        {text}
      </StyledText>
    </Pressable>
  );
};

export default MoreOptionsBottomSheet;
