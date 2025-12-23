import { StyledText } from '@components';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';
import { useFetchReferralCard } from '@hooks';

const InviteRewardCard = () => {
  const { data } = useFetchReferralCard();

  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={{ uri: data?.bottomSheetGift }}
        style={styles.icon}
      />
      <View style={styles.textWrapper}>
        <StyledText variant="h4">{data?.bottomSheetTitle ?? ''}</StyledText>
        <StyledText style={styles.infoText} variant="b2-m">
          {data?.bottomSheetSubtitle ?? ''}
        </StyledText>
      </View>
    </View>
  );
};

export default InviteRewardCard;
