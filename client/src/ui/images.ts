const images = {
  Form: require('@/assets/images/Form.webp'), Recall: require('@/assets/images/Recall.webp'),
  Rescued: require('@/assets/images/Rescued.webp'), Rocco: require('@/assets/images/Rocco.webp'),
  banner: require('@/assets/images/banner.webp'), bull: require('@/assets/images/bull.webp'),
  claude: require('@/assets/images/claude.webp'), coin: require('@/assets/images/coin.webp'),
  face: require('@/assets/images/face.webp'), gpt: require('@/assets/images/gpt.webp'),
  insta: require('@/assets/images/insta.webp'), tik: require('@/assets/images/tik.webp'), yt: require('@/assets/images/yt.webp'),
  interest0: require('@/assets/images/interest0.webp'), interest1: require('@/assets/images/interest1.webp'),
  interest2: require('@/assets/images/interest2.webp'), interest3: require('@/assets/images/interest3.webp'),
  interest4: require('@/assets/images/interest4.webp'), interest5: require('@/assets/images/interest5.webp'),
  link: require('@/assets/images/link.webp'), owner: require('@/assets/images/owner.webp'),
  pass: require('@/assets/images/pass.webp'), plane: require('@/assets/images/plane.webp'),
  person0: require('@/assets/images/person0.webp'), person1: require('@/assets/images/person1.webp'),
  person2: require('@/assets/images/person2.webp'), person3: require('@/assets/images/person3.webp'),
  photo0: require('@/assets/images/photo0.webp'), photo1: require('@/assets/images/photo1.webp'),
  photo2: require('@/assets/images/photo2.webp'), photo3: require('@/assets/images/photo3.webp'),
  photo4: require('@/assets/images/photo4.webp'), product: require('@/assets/images/product.webp'),
  script: require('@/assets/images/script.webp'), shield: require('@/assets/images/shield.webp'),
  video0: require('@/assets/images/video0.webp'), video1: require('@/assets/images/video1.webp'),
  video2: require('@/assets/images/video2.webp'), video3: require('@/assets/images/video3.webp'),
  video4: require('@/assets/images/video4.webp'), video5: require('@/assets/images/video5.webp'),
  welcome: require('@/assets/images/welcome.webp'),
  heroArt: require('@/assets/landing/hero.webp'), discovery: require('@/assets/landing/discovery.webp'),
  earnings: require('@/assets/landing/earnings.webp'), overview: require('@/assets/landing/overview.webp'),
};
export type ImageKey = keyof typeof images;
export const samples = [
  require('@/assets/video/sample0.mp4'), require('@/assets/video/sample1.mp4'), require('@/assets/video/sample2.mp4'),
  require('@/assets/video/sample3.mp4'), require('@/assets/video/sample4.mp4'),
] as number[];
export default images as Record<ImageKey, number>;
