import { useUserDetailsQuery } from './userDetails';
/*
 -- Add photos nudge in U2’s Photo Dump 
    - If U1 has uploaded < 4 photos on their profile and U2 has uploaded > 2 photos, 
      then they can see only 2 photos. In all other cases, all U2 photos will be visible. 
*/

const maxClearPhotos = 2;
const requiredPhotos = 4;
const photoDumpClearCount = Math.max(0, maxClearPhotos - 1);

export const usePhotoNudge = (u2PhotosCount: number) => {
  const { data: userData } = useUserDetailsQuery();
  const u1PhotoCount = userData?.userMedia?.length || 0;
  // return (userData?.userMedia ?? []).filter(
  //   (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
  // ).length;

  const isLocked =
    u1PhotoCount < requiredPhotos && u2PhotosCount > maxClearPhotos;

  return {
    isLocked,
    u1PhotoCount,
    maxClearPhotos,
    photoDumpClearCount,
  };
};

export default usePhotoNudge;
