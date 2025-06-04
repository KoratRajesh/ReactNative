import { View } from 'react-native';
import { BaseButton, StyledText } from '@components';
import styles from './styles';
import { Props } from './types';
import FastImage from '@d11/react-native-fast-image';

const assetMapping = {
  hometown: require('@images/user-profile-edit-screen/hometown.webp'),
  'dating goals': require('@images/user-profile-edit-screen/dating-intention.webp'),
  'religious belief': require('@images/user-profile-edit-screen/religious-beliefs.webp'),
};

const EmptyFieldCard = ({ onTapAddNow, field }: Props) => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.iconView}>
        <FastImage
          resizeMode="contain"
          source={assetMapping[field]}
          style={styles.icon}
        />
      </View>
      <View style={styles.insideWrap}>
        <StyledText style={styles.titleText} variant="h3">
          Your {field} is missing!
        </StyledText>
        <StyledText style={styles.subTitleText} variant="b1-m">
          You haven’t added your {field} yet. Add now to use this filter
        </StyledText>
      </View>
      <View style={styles.buttonWrap}>
        <BaseButton label="Add now" onPress={onTapAddNow} />
      </View>
    </View>
  );
};

export default EmptyFieldCard;
