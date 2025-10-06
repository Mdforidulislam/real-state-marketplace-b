import {
  Controller,
  Get,
  Param,
  HttpStatus,
  // RawBody,
} from '@nestjs/common';

import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { ResponseService } from '@/utils/response';
// import { Public } from '../auth/auth.decorator';

import { StripeService } from '@/helper/stripe/stripe.service';
// import { ApiError } from '@/utils/api_error';

@Controller('stripe')
export class StripeController {
  constructor(private stripeService: StripeService) {}

  @Get('/checkout-session/:id')
  @Roles(Role.CUSTOMER)
  async getSuccessStripeSessionData(@Param() id: string) {
    const result = await this.stripeService.stripe.checkout.sessions.retrieve(
      id,
      { expand: ['line_items', 'customer'] },
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.CREATED,
      message: `PropertyBoosting created successfully`,
      data: result,
    });
  }
}
