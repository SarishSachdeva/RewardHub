// Formats a number as Indian rupees, e.g. 1299 -> "₹1,299".
export function inr(n) {
  return "₹" + Number(n || 0).toLocaleString("en-IN");
}

// Formats a date as "5 Oct 2025".
export function fmtDate(d) {
  if (!d) return "-";
  return new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// Short label for a reward or coupon, e.g. "₹150 off" or "10% off".
export function discountLabel(r) {
  return r.discountType === "percent"
    ? `${r.discountValue}% off`
    : `${inr(r.discountValue)} off`;
}
