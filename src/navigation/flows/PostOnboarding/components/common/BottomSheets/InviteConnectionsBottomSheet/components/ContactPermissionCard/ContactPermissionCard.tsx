import { ForwardIcon, StyledText, TextButton } from '@components';
import { colors, dimensions } from '@foundation';
import { ContactsManager } from '@managers';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

const ContactPermissionCard = ({ onAllowAccess }) => {
  const [isPrompted, setIsPrompted] = useState(false);
  useEffect(() => {
    ContactsManager.getPermissionStatus().then((status) => {
      if (status === 'NOT_PROMPTED') {
        setIsPrompted(false);
      } else {
        setIsPrompted(true);
      }
    });
  }, []);

  return (
    <Pressable
      style={{
        backgroundColor: colors.primary.blueShadesBlue_10,
        borderRadius: 16,
        width: '100%',
        borderWidth: 1,
        borderColor: colors.others.blueL3,
        flexDirection: 'row',
        padding: 16,
        gap: 8,
        justifyContent: 'flex-end',
      }}
      onPress={onAllowAccess}
    >
      <View
        style={{
          flex: 1,
          gap: 4,
        }}
      >
        <StyledText
          variant="h4"
          style={{
            color: colors.typography.vampireBlack,
          }}
        >
          Top Suggestions
        </StyledText>
        <StyledText
          variant="b2-m"
          style={{
            flex: 0.7,
            color: colors.typography.onyx,
          }}
        >
          Share your contacts and see who has more friends on Schmooze!
        </StyledText>
        <TextButton
          colorScheme="blue"
          label={isPrompted ? 'Open settings' : 'Allow access'}
          size="lg"
          icon={
            <ForwardIcon color={colors.primary.yaleBlue} size={dimensions[3]} />
          }
          onPress={onAllowAccess}
        />
      </View>
      <FastImage
        resizeMode="contain"
        source={require('@images/common/invite-friends-new.webp')}
        style={{
          width: 70,
          height: 63,
        }}
      />
    </Pressable>
  );
};

export default ContactPermissionCard;
