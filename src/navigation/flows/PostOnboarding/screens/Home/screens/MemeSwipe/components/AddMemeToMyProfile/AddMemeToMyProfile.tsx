import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { BaseButton, HighlightedText, InfoIcon, PlusIcon } from '@components';
import { AddToProfileProps } from './types';
import { colors } from '@foundation';
import styles from './styles';

const AddMemeToMyProfileView = ({
  onPressInfo,
  onPreAddToMyProfile,
  imageUrl,
  from,
}: AddToProfileProps) => {
  return (
    <View style={styles.addToProfileWrap}>
      <Pressable style={styles.infoIcon} onPress={onPressInfo}>
        <InfoIcon color={colors.primary.yaleBlue} size={16} />
      </Pressable>
      <FastImage
        resizeMode="cover"
        source={{ uri: imageUrl }}
        style={styles.memeImage}
      />
      <HighlightedText
        backgroundColor={colors.background.tidalGreen}
        color={colors.typography.vampireBlack}
        coloredWords={['Show off your humor']}
        normalColor={colors.typography.vampireBlack}
        text={`Show off your humor! Add this to your profile & attract matches`}
      />
      <BaseButton
        label="Add to my profile"
        size="sm"
        variant={from === 'more' ? 'blue' : 'outline'}
        icon={
          <PlusIcon
            size={16}
            strokeWidth={1.8}
            color={
              from === 'more' ? colors.common.white : colors.primary.yaleBlue
            }
          />
        }
        onPress={onPreAddToMyProfile}
      />
    </View>
  );
};

export default AddMemeToMyProfileView;
