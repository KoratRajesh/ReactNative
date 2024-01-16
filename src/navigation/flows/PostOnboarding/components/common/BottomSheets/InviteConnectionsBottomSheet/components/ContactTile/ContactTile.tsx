import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';
import { useInviteContactMutation } from '@hooks';

import { View } from 'react-native';

const tileColors = [
  '#92CCF3',
  colors.lilacPurpleExtraLight,
  colors.redAccent,
  colors.orangeAccent,
  colors.coolMint1,
];

const ContactTile = (data: {
  fullName: string;
  commonConnections: number;
  mobileNumber: string;
  hasInvited: boolean;
}) => {
  const { fullName, commonConnections, mobileNumber, hasInvited } = data;
  const { mutate } = useInviteContactMutation({});
  const onPressInvite = () => {
    mutate({
      contact: data,
      isRemind: hasInvited,
    });
  };

  return (
    <View
      style={{
        flexDirection: 'row',
        marginTop: 20,
        gap: 12,
        width: '100%',
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          height: 44,
          width: 44,
          borderRadius: 22,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor:
            tileColors[Math.floor(Math.random() * tileColors.length)],
        }}
      >
        <StyledText variant="h2">
          {fullName.substring(0, 1).toUpperCase()}
        </StyledText>
      </View>
      <View
        style={{
          gap: 4,
        }}
      >
        <StyledText variant="b2-m">{fullName}</StyledText>
        <StyledText
          variant="c1"
          style={{
            color: colors.onyx,
          }}
        >
          {'+91 ' + mobileNumber}
        </StyledText>
        <StyledText
          variant="c1-m"
          style={{
            color: colors.blueTypo,
          }}
        >{`${commonConnections} Friends on Schmooze`}</StyledText>
      </View>
      <View
        style={{
          flex: 1,
        }}
      />
      {hasInvited ? (
        <BaseButton
          label={'Remind'}
          size="xs"
          variant="outlined"
          onPress={onPressInvite}
        />
      ) : (
        <BaseButton label={'Invite'} size="xs" onPress={onPressInvite} />
      )}
    </View>
  );
};

export default ContactTile;
