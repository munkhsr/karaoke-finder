// The partner shown in the homepage popup, or null for the house ad.
// A partner is an object like:
//   { id, image, width, height, alt, tel, telLabel, hotspot }
// with the image in public/assets/partners/. `hotspot` is the phone number's
// box on the image, in percent of its size: only that area dials `tel`.
export const POPUP_PARTNER = null;

// Partner banners in the page: `home` sits under the homepage search box and
// `song_detail` under the song codes. null shows the house banner there.
// A partner is an object like:
//   { id, image, width, height, alt, links: [{ target, href, external, label, hotspot }] }
// Each link is a tappable box on the image, in percent of its size; the rest
// of the image does nothing.
export const PAGE_PARTNERS = {
  home: null,
  song_detail: null,
};
