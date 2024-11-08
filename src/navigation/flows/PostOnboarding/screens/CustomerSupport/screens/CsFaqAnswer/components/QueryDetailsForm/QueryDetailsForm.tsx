import { View, Pressable } from 'react-native';
import {
  StyledText,
  ArrowIcon,
  BottomSheetRef,
  BottomSheet,
} from '@components';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import TextArea from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/components/TextArea';

import { useRef, useState } from 'react';
import FaqCategorySheet from '../FaqCategorySheet';

const QueryDetailsForm = () => {
  const categorySheetRef = useRef<BottomSheetRef>(null);

  const [selectedCategory, setSelectedCategory] =
    useState<string>('Select issue type');

  const onPressCategory = (category: string) => {
    setSelectedCategory(category);
    categorySheetRef.current?.dismiss();
  };

  const onPressRelationTab = () => {
    categorySheetRef.current?.present();
  };

  return (
    <View style={styles.emptyState}>
      <View style={styles.moreInfoContainer}>
        <StyledText variant="h4">Your query is related to?</StyledText>
        <Pressable
          style={styles.queryRelationContainer}
          onPress={onPressRelationTab}
        >
          <StyledText style={styles.issueText} variant="b1">
            {selectedCategory}
          </StyledText>
          <Pressable style={styles.arrowIcon} onPress={onPressRelationTab}>
            <ArrowIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
          </Pressable>
        </Pressable>
      </View>
      <View style={styles.moreInfoContainer}>
        <StyledText variant="h4">Add more information (optional)</StyledText>
        <TextArea
          multiline
          blurOnSubmit={false}
          numberOfLines={3}
          placeholder={`Share more details...`}
        />
      </View>
      <BottomSheet ref={categorySheetRef}>
        <FaqCategorySheet onPressCategory={onPressCategory} />
      </BottomSheet>
    </View>
  );
};

export default QueryDetailsForm;
