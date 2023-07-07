import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, dimensions } from '@foundation';
import {
  BackWithShaftIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { AddTagSection, ExtraMemes, Footer, TopMeme } from './components';

import { styles } from './styles';
import type { Props } from './types';
import { useFetchUgcTags } from '@hooks';

const AddTag = ({ route }: Props) => {
  const { data } = useFetchUgcTags();
  console.log(data);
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
          <AddTagSection />
        </View>
      </View>
      <ExtraMemes data={route.params.images} />
      <Footer />
    </ScreenFrame>
  );
};

export default AddTag;
