import { View } from 'react-native';
import { Props } from './types';
import { colors } from '@foundation';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { StyledText } from '@components';
import { useFetchInitData } from '@hooks';

const assetsMap = {
  blue: require('@images/user-profile-edit-screen/dating-intention.webp'),
  green: require('@images/match-recommendation-screen/dating-intention-green.webp'),
};

const DatingIntentionsField = ({ datingIntentions, variant }: Props) => {
  const backgroundStyles = {
    backgroundColor:
      variant == 'blue' ? colors.common.white : colors.greenShades.matchRecCard,
  };
  const { data } = useFetchInitData({
    select: (data) => data.datingIntentionChoicesWithDescription,
  });
  const findDatingIntentionsByTitle = () => {
    return (
      data?.find((item) => item.title === datingIntentions)?.description ?? ''
    );
  };

  return (
    <View style={styles.wrapper}>
      <View style={[styles.datingIntentionsWrapper, backgroundStyles]}>
        <FastImage source={assetsMap[variant]} style={styles.icon} />
        <View style={{ rowGap: 4, flex: 1 }}>
          <StyledText style={styles.titleWrapper} variant="b1-m">
            {datingIntentions}
          </StyledText>
          <StyledText style={styles.descriptionWrapper} variant="b2-m">
            {findDatingIntentionsByTitle()}
          </StyledText>
        </View>
      </View>
    </View>
  );
};

export default DatingIntentionsField;
