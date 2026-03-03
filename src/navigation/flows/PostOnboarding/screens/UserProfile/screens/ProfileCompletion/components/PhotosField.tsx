import { StyleSheet, View } from 'react-native';
import { dimensions } from '@foundation';
import FieldHeader from './FieldHeader';
import PhotoGallery from '../../UserProfileEdit/components/Fields/PhotoGallery/PhotoGallery';
import { useEffect } from 'react';
import { useUserDetailsQuery } from '@hooks';
import { RenderedComponentProps } from '../types';

const PhotosField = ({ onValueChange }: RenderedComponentProps) => {
  const { data: userMedia = [] } = useUserDetailsQuery({
    select: (data) =>
      data.userMedia.filter(
        (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
      ),
  });

  useEffect(() => {
    onValueChange(userMedia.length >= 2, { userMedia });
  }, [userMedia, onValueChange]);

  return (
    <View style={styles.wrap}>
      <FieldHeader
        field="photos"
        // subTitle={`${userMedia.length} of 6 added`}
      />
      <View style={styles.galleryContainer}>
        <PhotoGallery />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  galleryContainer: {
    flex: 1,
    minHeight: 400, // Ensure it has enough space
  },
  wrap: { flex: 1, gap: dimensions[6], padding: dimensions[5] },
});

export default PhotosField;
