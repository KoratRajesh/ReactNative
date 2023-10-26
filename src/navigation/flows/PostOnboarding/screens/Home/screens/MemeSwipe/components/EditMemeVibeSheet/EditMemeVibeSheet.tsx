import { View } from 'react-native';

import FastImage from 'react-native-fast-image';
import {
  ArrowIcon,
  BaseButton,
  EditIcon,
  StyledText,
  TextButton,
} from '@components';
import { colors } from '@foundation';
import styles from './styles';
import { Props } from './types';

const EditMemeVibeSheet = ({ onPressReportAnyway, onPressEditVibe }: Props) => {
  return (
    <View style={styles.sheetWrapper}>
      <View style={styles.imageWrapper}>
        <FastImage
          source={require('@images/meme-swipe-screen/UnfollowReport.webp')}
          style={styles.image}
        />
      </View>
      <View style={styles.textWrapper}>
        <StyledText style={{ textAlign: 'center' }} variant="h3">
          Unfollow “At your own risk” ?
        </StyledText>
        <StyledText style={{ textAlign: 'center' }}>
          {`If you are uncomfortable seeing potentially offensive content, please unfollow 'At Your Own Risk' in your Meme Vibe.`}
        </StyledText>
      </View>
      <View style={styles.buttonWrapper}>
        <BaseButton
          icon={<EditIcon color={colors.white} />}
          label="Edit meme vibe"
          onPress={onPressEditVibe}
        />
        <View style={{ alignSelf: 'center' }}>
          <TextButton
            colorScheme="red"
            icon={<ArrowIcon />}
            label="Report Anyway"
            onPress={onPressReportAnyway}
          />
        </View>
      </View>
    </View>
  );
};

export default EditMemeVibeSheet;
