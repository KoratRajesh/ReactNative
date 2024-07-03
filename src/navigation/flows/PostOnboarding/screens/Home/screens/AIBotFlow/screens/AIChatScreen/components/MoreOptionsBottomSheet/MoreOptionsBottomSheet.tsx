import { ContactIcon, DeleteIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { Pressable, View } from 'react-native';

const MoreOptionsBottomSheet = ({
  onPressChangePersona,
  clearChat,
  submitFeedback,
}) => {
  return (
    <View>
      <OptionTile
        icon={<ContactIcon />}
        text={'Change persona'}
        onPress={onPressChangePersona}
      />
      <View />
      <OptionTile
        icon={<DeleteIcon />}
        text={'Clear all chats'}
        onPress={clearChat}
      />
      <View />
      <OptionTile
        icon={<DeleteIcon />}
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
