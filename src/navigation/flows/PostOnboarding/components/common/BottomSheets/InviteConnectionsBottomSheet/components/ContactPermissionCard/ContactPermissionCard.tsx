import { ForwardIcon, StyledText, TextButton } from '@components';
import { colors, dimensions } from '@foundation';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

const ContactPermissionCard = ({ onAllowAccess }) => {
  return (
    <Pressable
      style={{
        backgroundColor: colors.blueL5,
        borderRadius: 16,
        width: '100%',
        borderWidth: 1,
        borderColor: colors.blueL3,
        flexDirection: 'row',
        padding: 16,
        gap: 8,
      }}
      onPress={onAllowAccess}
    >
      <View
        style={{
          flex: 1,
          gap: 8,
        }}
      >
        <StyledText
          variant="h4"
          style={{
            color: colors.vampireBlack,
          }}
        >
          Top Suggestions
        </StyledText>
        <StyledText
          variant="b2-m"
          style={{
            flex: 1,
            color: colors.onyxBlue,
          }}
        >
          Share your contacts and see who has more friends on Schmooze!
        </StyledText>
        <TextButton
          colorScheme="blue"
          icon={<ForwardIcon size={dimensions[3]} />}
          label={'Allow access'}
          size="lg"
          onPress={onAllowAccess}
        />
      </View>
      <FastImage
        source={require('@images/common/invite-friends-new.webp')}
        style={{
          height: 54,
          width: 60,
        }}
      />
    </Pressable>
  );
};

export default ContactPermissionCard;
