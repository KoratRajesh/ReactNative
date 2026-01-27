import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';

import { ArrowIcon, StyledText } from '@components';

import styles from './styles';
import { Props } from './types';
import { colors, getZodiacIcon } from '@foundation';

const assetMapping = {
  Gender: require('@assets/images/common/gender.webp'),
  Pronouns: require('@assets/images/common/pronouns.webp'),
  School: require('@assets/images/common/school.webp'),
  College: require('@assets/images/common/school.webp'),
  Work: require('@assets/images/common/briefcase.webp'),
  Name: require('@images/user-profile-edit-screen/name.png'),
  Drinking: require('@images/user-profile-edit-screen/drinking.webp'),
  Smoking: require('@images/user-profile-edit-screen/smoking.webp'),
  Height: require('@images/user-profile-edit-screen/height.webp'),
  Hometown: require('@images/user-profile-edit-screen/hometown.webp'),
  'Languages I know': require('@images/user-profile-edit-screen/language.webp'),
  'Religious beliefs': require('@images/user-profile-edit-screen/religious-beliefs.webp'),
  'Dating goal': require('@images/user-profile-edit-screen/dating-intention.webp'),
};
const BasicDetailsTile = ({
  onPress,
  field,
  value,
  showUpdated = false,
}: Props) => {
  const isValidValue = value != null && value.length > 0;
  const displayValue = isValidValue ? value : 'Add';
  const valueStyle = isValidValue ? styles.text : styles.placeholderText;

  const asset = assetMapping[field];
  const isZodiac = field === 'Zodiac sign';
  const iconUrl = value
    ? getZodiacIcon(value, 'blue')
    : 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/zodiac-signs/libra-b.webp';

  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <View style={styles.header}>
        <FastImage
          resizeMode="contain"
          source={isZodiac ? { uri: iconUrl } : asset}
          style={styles.icon}
        />
        <StyledText style={styles.headingText}>{field}</StyledText>
        {showUpdated ? (
          <View style={styles.updatedWrap}>
            <StyledText style={styles.updated} variant="c1-m">
              Updated
            </StyledText>
          </View>
        ) : null}
      </View>
      <View style={styles.valueWrapper}>
        <StyledText numberOfLines={1} style={[styles.valueText, valueStyle]}>
          {displayValue}
        </StyledText>
        <ArrowIcon color={colors.primary.yaleBlue} />
      </View>
    </Pressable>
  );
};

export default BasicDetailsTile;
