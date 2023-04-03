import ImageTile from './ImageTile';

import { useUserDetailsQuery } from '@hooks';

const SelfTile = () => {
  const { data: profilePicUrl } = useUserDetailsQuery({
    select: (data) => data.profilePhotoUrl,
  });

  return <ImageTile url={profilePicUrl ?? ''} />;
};

export default SelfTile;
