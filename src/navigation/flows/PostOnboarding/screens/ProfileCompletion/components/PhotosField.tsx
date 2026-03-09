import { StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import PhotoGallery from '../../UserProfile/screens/UserProfileEdit/components/Fields/PhotoGallery/PhotoGallery';
import { useEffect } from 'react';
import { useUserDetailsQuery } from '@hooks';
import { RenderedComponentProps } from '../types';

const PhotosField = ({
  onValueChange,
  pendingAction,
}: RenderedComponentProps) => {
  const { data: userMedia = [] } = useUserDetailsQuery({
    select: (data) =>
      data.userMedia.filter(
        (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
      ),
  });

  useEffect(() => {
    onValueChange(userMedia.length >= 1);
  }, [userMedia, onValueChange]);

  return (
    <View style={styles.wrap}>
      <FieldHeader
        field="photos"
        subTitle={'Hold and drag to reorder the photos'}
      />
      <View style={styles.galleryContainer}>
        <PhotoGallery
          hideHeader
          flow="profile-completion"
          pendingAction={pendingAction}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  galleryContainer: {
    flex: 1,
  },
  wrap: { flex: 1, gap: dimensions[6], paddingVertical: dimensions[5] },
});

export default PhotosField;
