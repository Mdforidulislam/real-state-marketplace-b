import { PrismaService } from '@/helper/prisma.service';
import { UserService } from '@/modules/user/user.service';
import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { PlanName, Role } from '@prisma/client';
import { BcryptService } from './bcrypt.service';
import { LocationService } from '@/modules/location/location.service';
import { seedLocations } from '@/locationData';
import { generateSlug } from './slugGenerator';
import { ConfigService } from '@/config/config.service';
// import { seedLocations } from '@/locationData';

@Injectable()
export class AdminInitService implements OnModuleInit {
  private readonly logger = new Logger(AdminInitService.name);
  private;

  constructor(
    private readonly userService: UserService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
    private readonly bcryptService: BcryptService,
    private readonly locationService: LocationService,
  ) {}

  async findByEmailOrContact(email: string, contactNo: string) {
    return this.prisma.user.findFirst({
      where: {
        OR: [{ email }, { contactNo }],
      },
    });
  }

  async onModuleInit() {
    this.logger.log('🚀 Running SeedingService...');
    await this.handleAdminCreation();
    await this.handleBrokerFirmCreation();
    await this.handleCustomerCreation();
    await this.handleBrokerCreation();
    await this.handlePlansCreation();

    this.logger.log('🚀 Seeding completed...');
  }

  async handleAdminCreation() {
    try {
      const email = 'admin@example.com';
      const contactNo = '017000000003';
      const password = '123456';

      const exists = await this.findByEmailOrContact(email, contactNo);
      if (exists) {
        // this.logger.log('✅ Admin already exists. Skipping auto-create.');
        return;
      }

      await this.userService.createAdmin({
        email,
        contactNo,
        username: 'euhan',
        password,
        role: Role.ADMIN,
        admin: {
          fullName: 'Super Admin',
          location: 'Head Office',
        },
      });

      this.logger.log('✅ Default admin created successfully.');
    } catch (error) {
      this.logger.error('❌ Failed to create default admin', error.stack);
    }
  }

  async handleBrokerFirmCreation() {
    try {
      const email = 'firm@example.com';
      const contactNo = '017000000008';
      const password = '123456';

      const exists = await this.findByEmailOrContact(email, contactNo);
      if (exists) {
        // this.logger.log('✅ Broker Firm already exists. Skipping auto-create.');
        return;
      }

      await this.userService.createBrokerFirm({
        email,
        contactNo,
        username: 'ab_firm',
        password,
        role: Role.ADMIN,
        brokerFirm: {
          name: 'Broker Firm',
          location: 'Head Office',
        },
      });

      this.logger.log('✅ Default broker firm created successfully.');
    } catch (error) {
      this.logger.error('❌ Failed to create default broker firm', error.stack);
    }
  }

  async handleBrokerCreation() {
    try {
      const email = 'broker@example.com';
      const contactNo = '017000000009';
      const password = '123456';

      // 1. Check if broker already exists
      const exists = await this.findByEmailOrContact(email, contactNo);
      if (exists) {
        // this.logger.log('✅ Broker already exists. Skipping auto-create.');
        return;
      }

      // 2. Ensure broker firm exists
      let brokerFirm = await this.prisma.brokerFirm.findFirst();
      if (!brokerFirm) {
        await this.handleBrokerFirmCreation();
        brokerFirm = await this.prisma.brokerFirm.findFirst();
      }

      if (!brokerFirm) {
        this.logger.error(
          '❌ Failed to find or create Broker Firm for Broker.',
        );
        return;
      }

      const municipality = await this.prisma.location.findFirst({
        where: {
          name: {
            contains: 'dhaka north',
            mode: 'insensitive',
          },
          type: 'MUNICIPALITY',
        },
      });

      // 3. Create Broker user + profile
      await this.userService.createBroker({
        email,
        contactNo,
        username: 'israfil',
        password,
        role: Role.BROKER,
        broker: {
          fullName: 'Default Broker',
          brokerFirmId: brokerFirm.id,
          workingArea: municipality,
        },
      });

      this.logger.log('✅ Default Broker created successfully.');
    } catch (error) {
      console.log(error.message);
      this.logger.error('❌ Failed to create default Broker', error.stack);
    }
  }

  async handleCustomerCreation() {
    try {
      const email = 'customer@example.com';
      const contactNo = '017000000005';
      const password = await this.bcryptService.hash('123456');

      const exists = await this.findByEmailOrContact(email, contactNo);
      await this.locationService.seedMeilisearch();

      if (exists) {
        return;
      }
      console.log('-----🫎🫎🫎🫎🫎🫎🫎location seeding started');
      for (const county of seedLocations) {
        await this.prisma.$transaction(
          async (TX) => {
            const createdProvince =
              await this.locationService.createWithTrancsaction(
                { name: county.name, type: 'PROVINCE' },
                TX,
              );

            await Promise.all(
              county.municipalities.map((municipality) =>
                this.locationService.createWithTrancsaction(
                  {
                    name: municipality,
                    type: 'MUNICIPALITY',
                    parentId: createdProvince.id,
                    parentName: county.name,
                  },
                  TX,
                ),
              ),
            );
          },
          { timeout: 90000 },
        );
      }
      // 1️⃣ Create (or find) location hierarchy
      const province = await this.locationService.create({
        name: 'Dhaka',
        type: 'PROVINCE',
      });

      const municipality = await this.locationService.create({
        name: 'Dhaka North',
        type: 'MUNICIPALITY',
        parentId: province.id, // ✅ link to province
        parentName: province.name,
      });

      const area = await this.locationService.create({
        name: 'Gulshan',
        type: 'AREA',
        parentId: municipality.id, // ✅ link to municipality
        parentName: municipality.name,
      });

      // 2️⃣ Create default customer with property
      await this.prisma.user.create({
        data: {
          email,
          contactNo,
          password,
          role: Role.CUSTOMER,
          username: 'bajram',
          customer: {
            create: {
              fullName: 'Bajram',
              address: 'Dhaka City',
              sellingProperties: {
                create: {
                  name: 'Luxury Villa in Dhaka',
                  description: 'A beautiful modern villa with garden and pool.',
                  slug: generateSlug(`VILLA-4-Gulshan-Dhaka-39493JFL9`),
                  lat: '23.8103',
                  long: '90.4125',
                  price: 15000000,
                  livingArea: 3500,
                  constructionYear: 2018,
                  type: 'VILLA',
                  numberOfRoom: 5,
                  facilities: ['Pool', 'Garden', 'Garage'],
                  address: 'Gulshan, Dhaka',
                  provinceId: province.id,
                  municipalityId: municipality.id,
                  areaId: area.id,
                  files: {
                    createMany: {
                      data: [
                        {
                          url: 'https://i.ibb.co.com/xK8P0mGN/country.png',
                          type: 'IMAGE',
                        },
                        {
                          url: 'https://i.ibb.co.com/JWbN8NXz/image-6.png',
                          type: 'IMAGE',
                        },
                        {
                          url: 'https://i.ibb.co.com/Pvw77k2V/image-7.png',
                          type: 'IMAGE',
                        },
                        {
                          url: 'https://i.ibb.co.com/JWbN8NXz/image-6.png',
                          type: 'IMAGE',
                        },
                      ],
                    },
                  },
                },
              },
            },
          },
        },
      });
      await this.locationService.seedMeilisearch();

      this.logger.log(
        '✅ Default Customer created successfully with location hierarchy.',
      );
    } catch (error) {
      this.logger.error('❌ Failed to create default Customer', error.stack);
    }
  }

  async handlePlansCreation() {
    // this.logger.log('🚀 Seeding default subscription plans...');

    await this.prisma.$transaction(async (TX) => {
      // 1. Broker Firm Plan
      const existingBrokerPlan = await TX.brokerFirmSubscriptionPlan.findFirst(
        {},
      );

      if (existingBrokerPlan) {
        // this.logger.log(
        //   `✅ Broker Firm Plan (${brokerFirmPlanCreationData.planName}) already exists. Skipping.`,
        // );
      } else {
        await TX.brokerFirmSubscriptionPlan.create({
          data: brokerFirmPlanCreationData,
        });
        this.logger.log(
          `✨ Broker Firm Plan (${brokerFirmPlanCreationData.planName}) created successfully.`,
        );
      }

      // 2. Property Plan
      const existingPropertyPlan = await TX.propertySubscriptionPlan.findFirst(
        {},
      );

      if (existingPropertyPlan) {
        // this.logger.log(
        //   `✅ Property Plan (${propertyPlanCreationData.planName}) already exists. Skipping.`,
        // );
      } else {
        await TX.propertySubscriptionPlan.create({
          data: {
            ...propertyPlanCreationData,
            prices: { create: propertyPlanPrice },
          },
        });
        this.logger.log(
          `✨ Property Plan (${propertyPlanCreationData.planName}) created successfully.`,
        );
      }

      // 3. Boosting Plan
      const existingBoostingPlan = await TX.propertyBoostingPlan.findFirst({
        where: { stripePriceId: boostingPlan.stripePriceId },
      });

      if (existingBoostingPlan) {
        // this.logger.log(
        //   `✅ Boosting Plan (${boostingPlan.name}) already exists. Skipping.`,
        // );
      } else {
        await TX.propertyBoostingPlan.create({ data: boostingPlan });
        this.logger.log(
          `✨ Boosting Plan (${boostingPlan.name}) created successfully.`,
        );
      }
    });

    this.logger.log('🎉 Plan seeding completed.');
  }
}

const brokerFirmPlanCreationData = {
  planName: PlanName.POPULAR, //  BASIC POPULAR PREMIUM MAX
  name: 'test',
  description: 'test',
  featuresList: ['tes1', 'test2'],
  trialPeriodDays: 0,
  stripePriceId: 'price_1RxyQI2NDdVUG7DQVXh3invl',
  price: 20,
};

const propertyPlanCreationData = {
  planName: PlanName.POPULAR, //  BASIC POPULAR PREMIUM MAX
  name: 'test',
  description: 'test',
  featuresList: ['tes1', 'test2'],
  durationInDays: 20,
};

const propertyPlanPrice = {
  stripePriceId: 'price_1S1ApO2NDdVUG7DQRLse3FHI',
  price: 20,
  range: 2000000,
};

const boostingPlan = {
  name: 'Premium Property Boost',
  description: 'Boost your property listing to reach more potential buyers.',
  durationInDays: 30,
  stripePriceId: 'price_1Rz0JR2NDdVUG7DQuPP9flLH',
  price: 30,
};
