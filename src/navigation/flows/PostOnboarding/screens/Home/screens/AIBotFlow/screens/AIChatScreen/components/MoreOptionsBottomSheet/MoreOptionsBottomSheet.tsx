import { ContactIcon, DeleteIcon, Show, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { colors, stroke } from '@foundation';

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
          icon={<ContactIcon color={colors.common.black} />}
          text={'Change persona'}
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
        icon={<DeleteIcon color={colors.common.black} size={18} />}
        text={'Clear all chats'}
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
