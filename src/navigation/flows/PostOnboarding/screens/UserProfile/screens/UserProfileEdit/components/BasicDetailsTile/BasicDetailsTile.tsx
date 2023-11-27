import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { ArrowIcon, StyledText } from '@components';

import styles from './styles';
import { Props } from './types';
import { dimensions } from '@foundation';
const ICON_COLOR = '#0F5E92';

const assetMapping = {
  Gender: require('@assets/images/common/gender.webp'),
  Pronouns: require('@assets/images/common/pronouns.webp'),
  College: require('@assets/images/common/school.webp'),
  Work: require('@assets/images/common/briefcase.webp'),
  Name: require('@images/user-profile-edit-screen/name.png'),
  Drinking: require('@images/user-profile-edit-screen/drinking.webp'),
  Smoking: require('@images/user-profile-edit-screen/smoking.webp'),
  Height: require('@images/user-profile-edit-screen/height.webp'),
  Hometown: require('@images/user-profile-edit-screen/hometown.webp'),
  Languages: require('@images/user-profile-edit-screen/language.webp'),
  'Religious Beliefs': require('@images/user-profile-edit-screen/religious-beliefs.webp'),
  'Dating Intention': require('@images/user-profile-edit-screen/dating-intention.webp'),
};
const BasicDetailsTile = ({ onPress, field, value }: Props) => {
  const isValidValue = value != null && value.length > 0;
  const displayValue = isValidValue ? value : 'Add';
  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <View style={styles.headingWrapper}>
        <FastImage
          resizeMode="contain"
          source={assetMapping[field]}
          style={{ height: dimensions[4.5], width: dimensions[4.5] }}
        />
        <StyledText numberOfLines={1} style={styles.headingText} variant="b1-m">
          {field}
        </StyledText>
      </View>
      <StyledText
        style={isValidValue ? styles.text : styles.placeholderText}
        variant="b1-m"
      >
        {displayValue.length > 18
          ? displayValue.slice(0, 18) + '...'
          : displayValue}
      </StyledText>
      <ArrowIcon color={ICON_COLOR} />
    </Pressable>
  );
};

export default BasicDetailsTile;
