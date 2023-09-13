import ImageTile from './ImageTile';

import { useUserDetailsQuery } from '@hooks';

const SelfTile = () => {
  const { data: profilePic } = useUserDetailsQuery({
    select: (data) => data.userMedia[0],
  });

  return <ImageTile url={profilePic?.photoUrl ?? ''} />;
};

export default SelfTile;
