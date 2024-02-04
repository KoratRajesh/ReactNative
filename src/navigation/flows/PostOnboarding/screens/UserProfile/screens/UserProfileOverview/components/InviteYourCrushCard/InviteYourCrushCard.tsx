import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';
import { useCrushListQuery } from '@hooks';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';

const InviteYourCrushCard = ({ onPressInviteCrush }) => {
  const { data } = useCrushListQuery();
  const hasInvited = data?.pages && data.pages[0].totalCount > 0;

  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={require('@images/user-profile/invite-crush-card.webp')}
        style={{
          flex: 0.32,
          aspectRatio: 96 / 140,
        }}
      />
      <View
        style={{
          gap: 8,
          flex: 0.68,
        }}
      >
        <StyledText
          variant="h4"
          style={{
            color: colors.vampireBlack,
          }}
        >
          Match with your crush?
        </StyledText>
        <StyledText variant="b2-m">
          {`Send an `}
          <StyledText
            variant="b2-m"
            style={{
              color: colors.blueTypo,
            }}
          >
            anonymous invite.
          </StyledText>
          <StyledText
            variant="b2-m"
            style={{
              color: colors.onyxBlue,
            }}
          >
            {` If they accept and your compatibility is good, you can schmooze them!`}
          </StyledText>
        </StyledText>
        <BaseButton
          size="sm"
          icon={
            <FastImage
              source={require('@images/common/crush-icon.webp')}
              style={{
                height: 16,
                width: 16,
              }}
            />
          }
          label={
            hasInvited
              ? `Invited (${data.pages[0].totalCount})`
              : 'Invite your crush'
          }
          onPress={onPressInviteCrush}
        />
      </View>
    </View>
  );
};

export default InviteYourCrushCard;
