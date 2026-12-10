// Shared by the server (real discount) and the client (live preview),
// so both always agree on the number.
export function calcDiscount(coupon, subtotal) {
  if (!coupon) return 0;
  const value =
    coupon.discountType === "percent"
      ? Math.round((subtotal * coupon.discountValue) / 100)
      : coupon.discountValue;
  // A coupon can never make the order free beyond its subtotal.
  return Math.min(value, subtotal);
}
