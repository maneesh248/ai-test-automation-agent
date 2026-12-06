import Stripe from 'stripe';

let stripeInstance: Stripe | null = null;

/** Lazily initialize Stripe so build-time module evaluation does not fail if STRIPE_SECRET_KEY is unset. */
export function getStripe(): Stripe {
  if (!stripeInstance) {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey) {
      throw new Error('STRIPE_SECRET_KEY is not configured');
    }
    stripeInstance = new Stripe(secretKey, {
      apiVersion: '2023-10-16' as any,
      typescript: true,
    });
  }
  return stripeInstance;
}
