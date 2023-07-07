import { Alert, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, dimensions } from '@foundation';
import {
  BackWithShaftIcon,
  Chip,
  PlusIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { ExtraMemes, Footer, TopMeme } from './components';

import { styles } from './styles';
import type { Props } from './types';

const AddTag = ({ route }: Props) => {
  console.log(route.params.images[0].path);

  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={[styles.wrapper, wrapperStyles, buttonWrapperStyle]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={
              <BackWithShaftIcon
                color={colors.steelBlue}
                size={dimensions[4]}
              />
            }
          />
          <StyledText variant="h2">Tag the memes</StyledText>
        </View>
        <View style={styles.innerWrapper}>
          <StyledText style={styles.metaText} variant="b2-m">
            Tap to give the best experience to fellow users
          </StyledText>
          <TopMeme imageURI={route.params.images[0].path} />
          <View style={styles.addTagSection}>
            <StyledText variant="h4">What is this meme about?</StyledText>
            <StyledText style={styles.addTagMetaText} variant="b2-m">
              Add upto 3 tags
            </StyledText>
            <View style={styles.chipWrapper}>
              <Chip
                isSelected
                colorScheme="steelBlue"
                icon={<PlusIcon />}
                label="Add tag"
                onPress={() => Alert.alert('sadsadas')}
              />
            </View>
          </View>
        </View>
      </View>
      <ExtraMemes data={route.params.images} />
      <Footer />
    </ScreenFrame>
  );
};

export default AddTag;
