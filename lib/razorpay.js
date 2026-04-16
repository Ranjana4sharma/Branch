import Razorpay from "razorpay";

/** Razorpay Key ID (same value as Dashboard “Key id”) — server + checkout. */
export function getRazorpayKeyId() {
  return (
    process.env.RAZORPAY_KEY_ID ||
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
    ""
  );
}

export function getRazorpay() {
  const key_id = getRazorpayKeyId();
  const key_secret = process.env.RAZORPAY_KEY_SECRET;
  if (!key_id || !key_secret) {
    throw new Error(
      "Set RAZORPAY_KEY_SECRET and RAZORPAY_KEY_ID (or NEXT_PUBLIC_RAZORPAY_KEY_ID) in .env.local"
    );
  }
  return new Razorpay({ key_id, key_secret });
}
