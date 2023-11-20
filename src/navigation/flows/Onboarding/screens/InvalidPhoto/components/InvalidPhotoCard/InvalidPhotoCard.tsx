import { View } from 'react-native';
import FastImage from 'react-native-fast-image';

import { BaseButton, StyledText, UploadIcon } from '@components';

import styles from './styles';
import { Props } from './types';

const URL_MALE =
  'https://res.cloudinary.com/schmooze/image/upload/v1693912021/app-assets/Rectangle_5686_wv496n.jpg';
const URL_FEMALE =
  'https://res.cloudinary.com/schmooze/image/upload/v1693912023/app-assets/IMG20221009154256_rf5aix.jpg';

const InvalidPhotoCard = ({ profilePic, totalPics }: Props) => {
  const onClickUpload = () => {
    console.log('Upload');
  };
  return (
    <View style={styles.wrapper}>
      <FastImage source={{ uri: profilePic }} style={styles.image} />
      <FastImage
        source={require('@images/profile-verification-screen/warning.webp')}
        style={styles.warningImage}
      />
      <View style={styles.textView}>
        <StyledText style={{ textAlign: 'center' }} variant="h3">
          {totalPics === 1
            ? 'Your photo doesn’t follow Schmooze Guidelines'
            : `Your photos don't follow Schmooze Guidelines`}
        </StyledText>
        <StyledText style={{ textAlign: 'center' }}>
          Upload a photo showing your face to get matches. And help us keep
          Schmooze safe & authentic {`:)`}
        </StyledText>
      </View>
      <View style={styles.footerView}>
        <BaseButton
          icon={<UploadIcon />}
          label="Upload your photo"
          onPress={onClickUpload}
        />
        <View style={styles.countContainer}>
          <View style={{ flexDirection: 'row' }}>
            <FastImage
              source={{ uri: URL_MALE }}
              style={[
                styles.avatar,
                {
                  position: 'relative',
                  left: 7,
                },
              ]}
            />
            <FastImage source={{ uri: URL_FEMALE }} style={styles.avatar} />
          </View>
          <StyledText variant="c1-m">
            {`69k`}+ schmoozers getting real matches
          </StyledText>
        </View>
      </View>
    </View>
  );
};

export default InvalidPhotoCard;
