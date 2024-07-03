import { ContactIcon, DeleteIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { Pressable, View } from 'react-native';

const MoreOptionsBottomSheet = ({
  onPressChangePersona,
  clearChat,
  submitFeedback,
}) => {
  return (
    <View
      style={{
        padding: 20,
        gap: 12,
      }}
    >
      <OptionTile
        icon={<ContactIcon color={colors.common.black} />}
        text={'Change persona'}
        onPress={onPressChangePersona}
      />
      <View />
      <OptionTile
        icon={<DeleteIcon color={colors.common.black} />}
        text={'Clear all chats'}
        onPress={clearChat}
      />
      <View />
      <OptionTile
        icon={<DeleteIcon color={colors.common.black} />}
        text={'Submit feedback'}
        onPress={submitFeedback}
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
