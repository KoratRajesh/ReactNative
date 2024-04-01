const photos = Array.from({ length: 10 }, () => ({
  src:
    'https://source.unsplash.com/random?' + Math.floor(Math.random() * 100) + 1,
  width: Math.floor(Math.random() * 4) + 2,
  height: Math.floor(Math.random() * 4) + 2,
  id: Math.floor(Math.random() * 100) + 1,
}));
console.log(photos);
