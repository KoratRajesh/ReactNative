import { View } from 'react-native';
import { BaseButton, StyledText, UploadIcon } from '@components';
import { styles } from './styles';
import type { Props } from './types';
import { useFetchAllUgcTags, useMemeTaggingData } from '@hooks';
import { useMemo } from 'react';
import { getSelectedSeedsV2 } from '../../../../utils';
const Footer = ({ isLoading, onPressUpload }: Props) => {
  const { data: memeTaaggingData } = useMemeTaggingData();
  const { data: allTags } = useFetchAllUgcTags();

  const miscMin = useMemo(() => {
    return allTags?.miscTags.selectMin ?? 0;
  }, [allTags]);
  const categoryMin = useMemo(() => {
    return allTags?.categories.selectMin ?? 0;
  }, [allTags]);
  const langMin = useMemo(() => {
    return allTags?.languages.selectMin ?? 0;
  }, [allTags]);

  const isDataPublishable = () => {
    if (!memeTaaggingData) return false;
    const validityArray = [...memeTaaggingData.ugcMemes.values()].map(
      (meme) => {
        const selectedCategpryLength = getSelectedSeedsV2(meme).length;
        console.log(
          meme.languages.size,
          meme.miscTags.size,
          selectedCategpryLength
        );
        const isValid =
          meme.languages.size >= langMin &&
          meme.miscTags.size >= miscMin &&
          selectedCategpryLength >= categoryMin;
        return isValid;
      }
    );
    console.log(validityArray);
    return !validityArray.includes(false);
  };

  return (
    <View style={styles.footer}>
      <StyledText style={styles.footerText} variant="b2-m">
        Tag all memes to publish
      </StyledText>
      <BaseButton
        icon={<UploadIcon />}
        isDisabled={!isDataPublishable() || isLoading}
        isLoading={isLoading}
        label="Publish memes"
        onPress={onPressUpload}
      />
    </View>
  );
};

export default Footer;
