import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';
import { useCrushListQuery } from '@hooks';

import { NavigationProp } from '../../types';

import styles from './styles';
import { useNavigation } from '@react-navigation/native';

const InviteYourCrushCard = () => {
  const navigation = useNavigation<NavigationProp>();
  const { data } = useCrushListQuery();
  const hasInvited = data?.pages && data.pages[0].totalCount > 0;
  const onPressInvite = () => {
    if (hasInvited) {
      navigation.navigate('InviteYourCrush', { screen: 'CrushList' });
    } else {
      navigation.navigate('InviteYourCrush', { screen: 'InviteInstructions' });
    }
  };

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
        <View style={{ flex: 1, gap: 8 }}>
          <StyledText variant="h4">Match with your crush?</StyledText>
          <StyledText variant="b2-m">
            {`Send an `}
            <StyledText
              variant="b2-m"
              style={{
                color: colors._newColors.primary.yaleBlue,
              }}
            >
              anonymous invite.
            </StyledText>
            <StyledText
              variant="b2-m"
              style={{
                color: colors._newColors.typography.onyx,
              }}
            >
              {` If they accept and your compatibility is good, you can schmooze them!`}
            </StyledText>
          </StyledText>
        </View>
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
          onPress={onPressInvite}
        />
      </View>
    </View>
  );
};

export default InviteYourCrushCard;
