// The partner shown in the homepage popup. To change partner, replace the
// image and these values; set POPUP_PARTNER to null to show the house ad.
// `hotspot` is the phone number's box on the image, in percent of its size:
// only that area dials `tel`.
export const POPUP_PARTNER = {
  id: 'zuno-drive',
  image: '/assets/partners/zuno-popup.webp',
  width: 1080,
  height: 1350,
  alt: 'ZUNO DRIVE дуудлагын жолооч. Караокеноос гараад жолоогоо бидэнд даатга. Утас 8884 5650.',
  tel: '88845650',
  telLabel: 'ZUNO DRIVE руу залгах: 8884 5650',
  hotspot: { left: 10, top: 72, width: 80, height: 13.5 },
};

// Partner banners in the page: `home` sits under the homepage search box and
// `song_detail` under the song codes. Each link is a tappable box on the image,
// in percent of its size; the rest of the image does nothing. Set a placement
// to null to show the house banner there instead.
export const PAGE_PARTNERS = {
  home: {
    id: 'zuno-drive',
    image: '/assets/partners/zuno-home.webp',
    width: 1200,
    height: 600,
    alt: 'ZUNO DRIVE дуудлагын жолооч. Facebook-ээр бидэнтэй холбогдоорой. Утас 8884 5650.',
    links: [
      { target: 'facebook', href: 'https://www.facebook.com/profile.php?id=61596100404781', external: true, label: 'ZUNO DRIVE-ийн Facebook хуудсанд зочлох', hotspot: { left: 45.5, top: 42, width: 52.5, height: 21 } },
      { target: 'phone', href: 'tel:88845650', label: 'ZUNO DRIVE руу залгах: 8884 5650', hotspot: { left: 45.5, top: 65.5, width: 32, height: 16 } },
    ],
  },
  song_detail: {
    id: 'zuno-drive',
    image: '/assets/partners/zuno-code.webp',
    width: 1200,
    height: 400,
    alt: 'ZUNO DRIVE. Таны дуудлагын жолооч. Утас 8884 5650, 24/7, Улаанбаатар хот даяар.',
    links: [
      { target: 'phone', href: 'tel:88845650', label: 'ZUNO DRIVE руу залгах: 8884 5650', hotspot: { left: 49.5, top: 27.5, width: 47, height: 31 } },
    ],
  },
};
