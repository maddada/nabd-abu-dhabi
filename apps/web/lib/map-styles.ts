import { type ModeId } from "@/lib/modes"

// Legacy Google Maps JSON style arrays (google.maps.MapTypeStyle[]).
// These only apply to raster maps created WITHOUT a `mapId`.
// Sourced from https://snazzymaps.com.

// Community Pulse — "Simple Map" (https://snazzymaps.com/style/96774/simple-map)
const communityStyle: google.maps.MapTypeStyle[] = [
  { featureType: "administrative", elementType: "labels.text.fill", stylers: [{ color: "#444444" }] },
  { featureType: "landscape", elementType: "all", stylers: [{ color: "#f2f2f2" }] },
  { featureType: "landscape.man_made", elementType: "all", stylers: [{ visibility: "on" }] },
  { featureType: "poi", elementType: "all", stylers: [{ visibility: "off" }] },
  { featureType: "poi.attraction", elementType: "all", stylers: [{ visibility: "off" }] },
  { featureType: "poi.business", elementType: "all", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "all", stylers: [{ saturation: -100 }, { lightness: 45 }] },
  { featureType: "road", elementType: "geometry.fill", stylers: [{ saturation: "0" }, { visibility: "on" }, { color: "#fefefe" }] },
  { featureType: "road", elementType: "labels.text", stylers: [{ color: "#303030" }] },
  { featureType: "road", elementType: "labels.text.fill", stylers: [{ color: "#aca9a9" }, { visibility: "off" }] },
  { featureType: "road", elementType: "labels.text.stroke", stylers: [{ weight: "0.64" }, { color: "#393939" }, { visibility: "on" }] },
  { featureType: "road.highway", elementType: "all", stylers: [{ visibility: "on" }] },
  { featureType: "road.highway", elementType: "geometry.fill", stylers: [{ color: "#f9bc1e" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ visibility: "off" }] },
  { featureType: "road.highway", elementType: "labels.text.fill", stylers: [{ visibility: "off" }] },
  { featureType: "road.highway", elementType: "labels.text.stroke", stylers: [{ weight: "2.99" }, { visibility: "on" }] },
  { featureType: "road.arterial", elementType: "labels.icon", stylers: [{ visibility: "off" }] },
  { featureType: "transit", elementType: "all", stylers: [{ visibility: "off" }] },
  { featureType: "water", elementType: "all", stylers: [{ color: "#46bcec" }, { visibility: "on" }] },
]

// Social Good — "Uber 2017" (https://snazzymaps.com/style/90982/uber-2017)
const socialStyle: google.maps.MapTypeStyle[] = [
  { featureType: "all", elementType: "labels.text.fill", stylers: [{ color: "#7c93a3" }, { lightness: "-10" }] },
  { featureType: "administrative.country", elementType: "geometry", stylers: [{ visibility: "on" }] },
  { featureType: "administrative.country", elementType: "geometry.stroke", stylers: [{ color: "#a0a4a5" }] },
  { featureType: "administrative.province", elementType: "geometry.stroke", stylers: [{ color: "#62838e" }] },
  { featureType: "landscape", elementType: "geometry.fill", stylers: [{ color: "#dde3e3" }] },
  { featureType: "landscape.man_made", elementType: "geometry.stroke", stylers: [{ color: "#3f4a51" }, { weight: "0.30" }] },
  { featureType: "poi", elementType: "all", stylers: [{ visibility: "simplified" }] },
  { featureType: "poi.attraction", elementType: "all", stylers: [{ visibility: "on" }] },
  { featureType: "poi.business", elementType: "all", stylers: [{ visibility: "off" }] },
  { featureType: "poi.government", elementType: "all", stylers: [{ visibility: "off" }] },
  { featureType: "poi.park", elementType: "all", stylers: [{ visibility: "on" }] },
  { featureType: "poi.place_of_worship", elementType: "all", stylers: [{ visibility: "off" }] },
  { featureType: "poi.school", elementType: "all", stylers: [{ visibility: "off" }] },
  { featureType: "poi.sports_complex", elementType: "all", stylers: [{ visibility: "off" }] },
  { featureType: "road", elementType: "all", stylers: [{ saturation: "-100" }, { visibility: "on" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ visibility: "on" }] },
  { featureType: "road.highway", elementType: "geometry.fill", stylers: [{ color: "#bbcacf" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ lightness: "0" }, { color: "#bbcacf" }, { weight: "0.50" }] },
  { featureType: "road.highway", elementType: "labels", stylers: [{ visibility: "on" }] },
  { featureType: "road.highway", elementType: "labels.text", stylers: [{ visibility: "on" }] },
  { featureType: "road.highway.controlled_access", elementType: "geometry.fill", stylers: [{ color: "#ffffff" }] },
  { featureType: "road.highway.controlled_access", elementType: "geometry.stroke", stylers: [{ color: "#a9b4b8" }] },
  { featureType: "road.arterial", elementType: "labels.icon", stylers: [{ invert_lightness: true }, { saturation: "-7" }, { lightness: "3" }, { gamma: "1.80" }, { weight: "0.01" }] },
  { featureType: "transit", elementType: "all", stylers: [{ visibility: "off" }] },
  { featureType: "water", elementType: "geometry.fill", stylers: [{ color: "#a3c7df" }] },
]

// Investing — "Interface map" (https://snazzymaps.com/style/1243)
const investingStyle: google.maps.MapTypeStyle[] = [
  { featureType: "all", elementType: "labels.text", stylers: [{ color: "#878787" }] },
  { featureType: "all", elementType: "labels.text.stroke", stylers: [{ visibility: "off" }] },
  { featureType: "landscape", elementType: "all", stylers: [{ color: "#f9f5ed" }] },
  { featureType: "road.highway", elementType: "all", stylers: [{ color: "#f5f5f5" }] },
  { featureType: "road.highway", elementType: "geometry.stroke", stylers: [{ color: "#c9c9c9" }] },
  { featureType: "water", elementType: "all", stylers: [{ color: "#aee0f4" }] },
]

// Decision Brief uses the default Google Maps style (empty array).
export const MAP_STYLES: Record<ModeId, google.maps.MapTypeStyle[]> = {
  decision: [],
  investing: investingStyle,
  community: communityStyle,
  social: socialStyle,
}
