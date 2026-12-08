/* The address found for the owner's "Use my location" pin (Mapbox reverse geocoding). */
export type GeoAddress = {
  street: string;
  area: string;
  city: string;
  district: string;
  state: string;
  pincode: string;
};

/** One line for storage and the admin: "North Chokkar Street, Tenkasi, Tenkasi district, Tamil Nadu 627811". */
export function addressLine(a: GeoAddress) {
  const district = a.district && a.district !== a.city ? `${a.district} district` : "";
  const tail = [a.state, a.pincode].filter(Boolean).join(" ");
  return [a.street, a.area, a.city, district, tail].filter(Boolean).join(", ");
}
