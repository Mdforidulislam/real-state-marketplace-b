import { Inject, Injectable } from '@nestjs/common';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  public readonly stripe: Stripe;

  constructor(@Inject('STRIPE_SK') private readonly apiKey: string) {
    this.stripe = new Stripe(this.apiKey, {
      // apiVersion: '2025-07-30.basil'
    });
  }
}
