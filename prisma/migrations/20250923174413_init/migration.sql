-- CreateEnum
CREATE TYPE "public"."LocationType" AS ENUM ('COUNTRY', 'PROVINCE', 'MUNICIPALITY', 'AREA');

-- CreateEnum
CREATE TYPE "public"."BrokerGoalStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'PARTIALLY_ACHIEVED', 'ACHIEVED', 'OVERACHIEVED', 'FAILED');

-- CreateEnum
CREATE TYPE "public"."GoalPriority" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "public"."BrokerBidType" AS ENUM ('PERCENTAGE', 'FIXED');

-- CreateEnum
CREATE TYPE "public"."MeetType" AS ENUM ('VIEWING', 'ONLINE', 'CONTACT_SINGLE_OFFICE');

-- CreateEnum
CREATE TYPE "public"."PaymentType" AS ENUM ('BOOSTING', 'BROKER_FIRM', 'PROPERTY');

-- CreateEnum
CREATE TYPE "public"."NotificationType" AS ENUM ('SYSTEM', 'MESSAGE', 'ADMIN', 'PAYMENT', 'UPDATE');

-- CreateEnum
CREATE TYPE "public"."PlanType" AS ENUM ('SUBSRIPTION_CUSTOMER', 'SUBSCRIPTION_BROKER_FIRM');

-- CreateEnum
CREATE TYPE "public"."Role" AS ENUM ('SUPER_ADMIN', 'ADMIN', 'BROKER_FIRM', 'BROKER', 'CUSTOMER');

-- CreateEnum
CREATE TYPE "public"."status" AS ENUM ('ACTIVE', 'INACTIVE', 'BLOCKED', 'AVAILABLE', 'UNAVAILABLE', 'ON_RIDE');

-- CreateEnum
CREATE TYPE "public"."Lang" AS ENUM ('ENG', 'ARB');

-- CreateEnum
CREATE TYPE "public"."RoomType" AS ENUM ('PRIVATE', 'GROUP');

-- CreateEnum
CREATE TYPE "public"."HousingType" AS ENUM ('APARTMENT', 'STUDIO', 'PENTHOUSE', 'DUPLEX', 'TRIPLEX', 'CONDOMINIUM', 'VILLA', 'HOUSE', 'COTTAGE', 'HOLIDAY_HOME', 'TOWNHOUSE', 'SEMI_DETACHED_HOUSE', 'CHAIN_HOUSE', 'FARM_HOUSE', 'FOREST_PROPERTY', 'BUNGALOW', 'MOBILE_HOME', 'TINY_HOUSE', 'LOFT', 'PLOT_LAND', 'COMMERCIAL_PROPERTY', 'NEW_PRODUCTION');

-- CreateEnum
CREATE TYPE "public"."FileType" AS ENUM ('DOC', 'IMAGE', 'VIDEO');

-- CreateEnum
CREATE TYPE "public"."PropertyStatus" AS ENUM ('DRAFT', 'UPCOMING', 'FOR_SALE', 'UNDER_OFFER', 'SOLD', 'OFF_MARKET');

-- CreateEnum
CREATE TYPE "public"."TemplateType" AS ENUM ('RENTAL', 'BUY', 'SELL', 'AGGREMENT', 'CERTIFICATE');

-- CreateEnum
CREATE TYPE "public"."BrokerBidStatus" AS ENUM ('SUBMITTED', 'REJECTED', 'APPROVED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "public"."BuyerBidStatus" AS ENUM ('SUBMITTED', 'REJECTED', 'APPROVED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "public"."SubscriptionPlanStatus" AS ENUM ('ACTIVE', 'INACTIVE');

-- CreateEnum
CREATE TYPE "public"."SubscriptionStatus" AS ENUM ('PENDING', 'ACTIVE', 'EXPIRED', 'CANCELED', 'PAST_DUE', 'UNPAID', 'TRIALING');

-- CreateEnum
CREATE TYPE "public"."PaymentMethod" AS ENUM ('STRIPE', 'PAYPAL');

-- CreateEnum
CREATE TYPE "public"."PaymentStatus" AS ENUM ('REQUIRES_PAYMENT_METHOD', 'REQUIRES_CONFIRMATION', 'REQUIRES_ACTION', 'PROCESSING', 'REQUIRES_CAPTURE', 'CANCELED', 'SUCCEEDED', 'REFUNDED', 'PARTIALLY_REFUNDED', 'FAILED');

-- CreateEnum
CREATE TYPE "public"."Currency" AS ENUM ('USD', 'EUR', 'GBP', 'AUD', 'CAD', 'JPY');

-- CreateEnum
CREATE TYPE "public"."PlanName" AS ENUM ('BASIC', 'POPULAR', 'PREMIUM', 'MAX');

-- CreateEnum
CREATE TYPE "public"."AdvertiseStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'WAITING');

-- CreateEnum
CREATE TYPE "public"."TaskStatus" AS ENUM ('ASSIGNED', 'PROGRESS', 'UPCOMING', 'EXPIRED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "public"."BoostingStatus" AS ENUM ('PENDING', 'ACTIVE', 'EXPIRED', 'CANCELED', 'PAST_DUE', 'UNPAID', 'TRIALING');

-- CreateTable
CREATE TABLE "public"."users" (
    "id" TEXT NOT NULL,
    "username" TEXT,
    "email" TEXT NOT NULL,
    "description" TEXT,
    "bankId" TEXT,
    "contactNo" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "lang" "public"."Lang" NOT NULL DEFAULT 'ENG',
    "role" "public"."Role" NOT NULL DEFAULT 'CUSTOMER',
    "avatar" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "status" "public"."status" NOT NULL DEFAULT 'ACTIVE',
    "fcmToken" TEXT DEFAULT '',

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."verifications" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "otp" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "verifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."admins" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "location" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "admins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."broker_firms" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT,
    "registrationId" TEXT,
    "location" TEXT,
    "phoneNo" TEXT,
    "email" TEXT,
    "website" TEXT,
    "address" TEXT,
    "banner" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "broker_firms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."brokers" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fullName" TEXT,
    "workingAreaId" TEXT NOT NULL,
    "website" TEXT,
    "address" TEXT,
    "salary" DOUBLE PRECISION,
    "comission" DOUBLE PRECISION,
    "specialty" TEXT DEFAULT '',
    "rating" DOUBLE PRECISION DEFAULT 0,
    "bonus" DOUBLE PRECISION,
    "registerId" TEXT DEFAULT '',
    "brokerFirmId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "brokers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."customers" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fullName" TEXT,
    "location" TEXT,
    "address" TEXT,
    "streetAddr" TEXT,
    "area" TEXT,
    "city" TEXT,
    "zip" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "stripeCustomerId" TEXT,

    CONSTRAINT "customers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."broker_firm_settings" (
    "id" TEXT NOT NULL,
    "basicSalary" DOUBLE PRECISION NOT NULL,
    "stdCommision" DOUBLE PRECISION NOT NULL,
    "brokerFirmId" TEXT NOT NULL,

    CONSTRAINT "broker_firm_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."tasks" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "assignedById" TEXT,
    "assignedTo" TEXT,
    "status" "public"."TaskStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."properties" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT,
    "description" TEXT NOT NULL,
    "lat" TEXT NOT NULL,
    "long" TEXT NOT NULL,
    "address" TEXT,
    "price" DOUBLE PRECISION NOT NULL,
    "livingArea" DOUBLE PRECISION NOT NULL,
    "floorNumber" INTEGER DEFAULT 0,
    "monthlyFee" DOUBLE PRECISION DEFAULT 0,
    "constructionYear" INTEGER NOT NULL,
    "type" "public"."HousingType" NOT NULL,
    "packageType" "public"."PlanName",
    "numberOfRoom" INTEGER NOT NULL,
    "facilities" TEXT[],
    "sellerId" TEXT,
    "brokerId" TEXT,
    "brokerFirmId" TEXT,
    "status" "public"."PropertyStatus" NOT NULL DEFAULT 'DRAFT',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "buyerId" TEXT,
    "street" TEXT,
    "zipCode" TEXT,
    "provinceId" TEXT NOT NULL,
    "municipalityId" TEXT NOT NULL,
    "areaId" TEXT NOT NULL,

    CONSTRAINT "properties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Location" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "type" "public"."LocationType" NOT NULL,
    "slug" TEXT,
    "popularity" INTEGER NOT NULL DEFAULT 0,
    "parentName" TEXT,
    "parentId" TEXT,
    "searchableText" TEXT NOT NULL,

    CONSTRAINT "Location_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."Coordinates" (
    "id" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "long" DOUBLE PRECISION NOT NULL,
    "locationId" TEXT,

    CONSTRAINT "Coordinates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."property_brokers" (
    "id" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "brokerId" TEXT NOT NULL,
    "brokerFirmId" TEXT NOT NULL,
    "startDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "property_brokers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."property_sales" (
    "id" TEXT NOT NULL,
    "brokerId" TEXT NOT NULL,
    "brokerFirmId" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "bidId" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "brokerCommisionType" "public"."BrokerBidType",
    "brokerCommissionPrice" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "buyerBidId" TEXT NOT NULL,

    CONSTRAINT "property_sales_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."broker_goals" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "description" TEXT DEFAULT '',
    "targetValue" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "unit" INTEGER NOT NULL DEFAULT 0,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "priority" "public"."GoalPriority" NOT NULL DEFAULT 'LOW',
    "reward" TEXT DEFAULT '/NA',
    "brokerFirmId" TEXT NOT NULL,
    "status" "public"."BrokerGoalStatus" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "brokerId" TEXT,

    CONSTRAINT "broker_goals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."property_analytics" (
    "id" TEXT NOT NULL,
    "views" INTEGER NOT NULL DEFAULT 0,
    "interested" INTEGER NOT NULL DEFAULT 0,
    "daysInMarket" INTEGER NOT NULL DEFAULT 0,
    "propertyId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "property_analytics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."files" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "propertyId" TEXT,
    "url" TEXT NOT NULL,
    "type" "public"."FileType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "chatId" TEXT,

    CONSTRAINT "files_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."favourite_properties" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "favourite_properties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."broker_bids" (
    "id" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "brokerId" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "price" DOUBLE PRECISION,
    "type" "public"."BrokerBidType",
    "name" TEXT,
    "description" TEXT,
    "status" "public"."BrokerBidStatus" NOT NULL,
    "selectedBrokerId" TEXT,
    "selectedBrokerFirmId" TEXT,
    "brokerFirmId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "broker_bids_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."buyer_bids" (
    "id" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "brokerId" TEXT NOT NULL,
    "sellerId" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "name" TEXT,
    "description" TEXT,
    "status" "public"."BuyerBidStatus" NOT NULL,
    "selectedBuyerId" TEXT,
    "brokerFirmId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "chatId" TEXT,
    "propertySaleId" TEXT,

    CONSTRAINT "buyer_bids_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."property_documents" (
    "id" TEXT NOT NULL,
    "name" TEXT,
    "slug" TEXT,
    "description" TEXT,
    "url" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "brokerId" TEXT,
    "sellerId" TEXT,
    "buyerId" TEXT,
    "brokerFirmId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "property_documents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."property_boostings" (
    "id" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "brokerId" TEXT,
    "customerId" TEXT,
    "subscriptionId" TEXT NOT NULL,
    "stripeCustomerId" TEXT,
    "status" "public"."BoostingStatus" NOT NULL DEFAULT 'PENDING',
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "propertyBoostingPlanId" TEXT NOT NULL,

    CONSTRAINT "property_boostings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."property_boosting_plans" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "durationInDays" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "stripePriceId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "property_boosting_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."templates" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "brokerFirmId" TEXT,
    "brokerId" TEXT,
    "type" "public"."TemplateType" NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."favourite_templates" (
    "id" TEXT NOT NULL,
    "brokerFirmId" TEXT,
    "brokerId" TEXT,
    "templateId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "favourite_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."blogs" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "img" TEXT,
    "tags" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "blogs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."broker_schedules" (
    "id" TEXT NOT NULL,
    "brokerId" TEXT NOT NULL,
    "date" TIMESTAMP(3),
    "dayOfWeek" INTEGER,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "broker_schedules_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."bookings" (
    "id" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "sellerId" TEXT NOT NULL,
    "brokerFirmId" TEXT,
    "brokerId" TEXT NOT NULL,
    "propertyId" TEXT,
    "duration" INTEGER NOT NULL DEFAULT 120,
    "meetingType" "public"."MeetType" NOT NULL DEFAULT 'VIEWING',
    "name" TEXT NOT NULL,
    "contactNo" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updateAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."broker_firm_subscriptions" (
    "id" TEXT NOT NULL,
    "brokerFirmId" TEXT NOT NULL,
    "subscriptionStatus" "public"."SubscriptionStatus" NOT NULL DEFAULT 'PENDING',
    "stripeCustomerId" TEXT,
    "stripeSubscriptionId" TEXT,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "cancelRequest" BOOLEAN NOT NULL DEFAULT false,
    "brokerFirmSubscriptionPlanId" TEXT NOT NULL,

    CONSTRAINT "broker_firm_subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."property_subscriptions" (
    "id" TEXT NOT NULL,
    "customerId" TEXT NOT NULL,
    "subscriptionStatus" "public"."SubscriptionStatus" NOT NULL DEFAULT 'PENDING',
    "planName" "public"."PlanName" NOT NULL,
    "stripeCustomerId" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "cancelRequest" BOOLEAN NOT NULL DEFAULT false,
    "propertyId" TEXT NOT NULL,
    "propertySubscriptionPlanId" TEXT NOT NULL,
    "subscriptionPlanPriceId" TEXT NOT NULL,

    CONSTRAINT "property_subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."property_subscription_histories" (
    "id" TEXT NOT NULL,
    "propertyId" TEXT NOT NULL,
    "propertySubscriptionId" TEXT NOT NULL,
    "propertySubscriptionPlanId" TEXT NOT NULL,
    "subscriptionPlanPriceId" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "property_subscription_histories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."broker_firm_subscription_plans" (
    "id" TEXT NOT NULL,
    "stripePriceId" TEXT NOT NULL,
    "status" "public"."SubscriptionPlanStatus" NOT NULL DEFAULT 'ACTIVE',
    "planName" "public"."PlanName" NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT,
    "description" TEXT NOT NULL,
    "featuresList" TEXT[],
    "trialPeriodDays" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "broker_firm_subscription_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."property_subscription_plan_prices" (
    "id" TEXT NOT NULL,
    "stripePriceId" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "range" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "propertySubscriptionPlanId" TEXT NOT NULL,

    CONSTRAINT "property_subscription_plan_prices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."property_subscription_plans" (
    "id" TEXT NOT NULL,
    "status" "public"."SubscriptionPlanStatus" NOT NULL DEFAULT 'ACTIVE',
    "planName" "public"."PlanName" NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT,
    "description" TEXT NOT NULL,
    "featuresList" TEXT[],
    "tag" TEXT DEFAULT '',
    "durationInDays" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "property_subscription_plans_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."payments" (
    "id" TEXT NOT NULL,
    "customerId" TEXT,
    "brokerFirmId" TEXT,
    "amount" DOUBLE PRECISION NOT NULL,
    "type" "public"."PaymentType" NOT NULL,
    "currency" TEXT NOT NULL,
    "paymentDate" TIMESTAMP(3) NOT NULL,
    "paymentStatus" "public"."PaymentStatus" NOT NULL,
    "propertySubscritionId" TEXT,
    "brokerFirmSubscriptionId" TEXT,
    "subscriptionPlanId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "propertyBoostingId" TEXT,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."notifications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "data" TEXT,
    "type" "public"."NotificationType" NOT NULL DEFAULT 'SYSTEM',
    "actionUrl" TEXT DEFAULT '',
    "fcmToken" TEXT NOT NULL DEFAULT '',
    "read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."room_users" (
    "id" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "room_users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."rooms" (
    "id" TEXT NOT NULL,
    "type" "public"."RoomType" NOT NULL DEFAULT 'GROUP',
    "name" TEXT,
    "description" TEXT,
    "img" TEXT,
    "creatorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT,
    "lastMessageId" TEXT,

    CONSTRAINT "rooms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."chats" (
    "id" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "roomId" TEXT NOT NULL,
    "message" TEXT NOT NULL DEFAULT '',
    "brokerBidId" TEXT,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "buyerBidId" TEXT,

    CONSTRAINT "chats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."logs" (
    "id" TEXT NOT NULL,
    "success" BOOLEAN NOT NULL DEFAULT false,
    "message" TEXT NOT NULL DEFAULT '',
    "route" TEXT NOT NULL DEFAULT '',
    "stack" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "public"."users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "public"."users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_contactNo_key" ON "public"."users"("contactNo");

-- CreateIndex
CREATE INDEX "users_email_role_status_createdAt_idx" ON "public"."users"("email", "role", "status", "createdAt");

-- CreateIndex
CREATE INDEX "verifications_userId_email_createdAt_idx" ON "public"."verifications"("userId", "email", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "admins_userId_key" ON "public"."admins"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "broker_firms_userId_key" ON "public"."broker_firms"("userId");

-- CreateIndex
CREATE INDEX "broker_firms_createdAt_idx" ON "public"."broker_firms"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "brokers_userId_key" ON "public"."brokers"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "brokers_workingAreaId_key" ON "public"."brokers"("workingAreaId");

-- CreateIndex
CREATE INDEX "brokers_brokerFirmId_idx" ON "public"."brokers"("brokerFirmId");

-- CreateIndex
CREATE INDEX "brokers_rating_idx" ON "public"."brokers"("rating");

-- CreateIndex
CREATE INDEX "brokers_createdAt_idx" ON "public"."brokers"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "customers_userId_key" ON "public"."customers"("userId");

-- CreateIndex
CREATE INDEX "customers_createdAt_idx" ON "public"."customers"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "broker_firm_settings_brokerFirmId_key" ON "public"."broker_firm_settings"("brokerFirmId");

-- CreateIndex
CREATE INDEX "tasks_assignedById_idx" ON "public"."tasks"("assignedById");

-- CreateIndex
CREATE INDEX "tasks_status_date_idx" ON "public"."tasks"("status", "date");

-- CreateIndex
CREATE INDEX "tasks_date_idx" ON "public"."tasks"("date");

-- CreateIndex
CREATE INDEX "tasks_assignedTo_idx" ON "public"."tasks"("assignedTo");

-- CreateIndex
CREATE UNIQUE INDEX "properties_slug_key" ON "public"."properties"("slug");

-- CreateIndex
CREATE INDEX "properties_status_idx" ON "public"."properties"("status");

-- CreateIndex
CREATE INDEX "properties_type_idx" ON "public"."properties"("type");

-- CreateIndex
CREATE INDEX "properties_brokerFirmId_idx" ON "public"."properties"("brokerFirmId");

-- CreateIndex
CREATE INDEX "properties_createdAt_idx" ON "public"."properties"("createdAt");

-- CreateIndex
CREATE INDEX "properties_sellerId_idx" ON "public"."properties"("sellerId");

-- CreateIndex
CREATE INDEX "properties_buyerId_idx" ON "public"."properties"("buyerId");

-- CreateIndex
CREATE INDEX "properties_provinceId_idx" ON "public"."properties"("provinceId");

-- CreateIndex
CREATE INDEX "properties_areaId_idx" ON "public"."properties"("areaId");

-- CreateIndex
CREATE INDEX "properties_municipalityId_idx" ON "public"."properties"("municipalityId");

-- CreateIndex
CREATE UNIQUE INDEX "Location_slug_key" ON "public"."Location"("slug");

-- CreateIndex
CREATE INDEX "Location_type_idx" ON "public"."Location"("type");

-- CreateIndex
CREATE INDEX "Location_searchableText_idx" ON "public"."Location"("searchableText");

-- CreateIndex
CREATE UNIQUE INDEX "Location_name_parentName_key" ON "public"."Location"("name", "parentName");

-- CreateIndex
CREATE UNIQUE INDEX "Coordinates_locationId_key" ON "public"."Coordinates"("locationId");

-- CreateIndex
CREATE INDEX "Coordinates_lat_long_idx" ON "public"."Coordinates"("lat", "long");

-- CreateIndex
CREATE INDEX "property_brokers_propertyId_idx" ON "public"."property_brokers"("propertyId");

-- CreateIndex
CREATE INDEX "property_brokers_brokerId_idx" ON "public"."property_brokers"("brokerId");

-- CreateIndex
CREATE INDEX "property_brokers_brokerFirmId_idx" ON "public"."property_brokers"("brokerFirmId");

-- CreateIndex
CREATE INDEX "property_brokers_startDate_endDate_idx" ON "public"."property_brokers"("startDate", "endDate");

-- CreateIndex
CREATE UNIQUE INDEX "property_sales_propertyId_key" ON "public"."property_sales"("propertyId");

-- CreateIndex
CREATE UNIQUE INDEX "property_sales_bidId_key" ON "public"."property_sales"("bidId");

-- CreateIndex
CREATE UNIQUE INDEX "property_sales_buyerBidId_key" ON "public"."property_sales"("buyerBidId");

-- CreateIndex
CREATE INDEX "property_sales_brokerId_idx" ON "public"."property_sales"("brokerId");

-- CreateIndex
CREATE INDEX "property_sales_brokerFirmId_idx" ON "public"."property_sales"("brokerFirmId");

-- CreateIndex
CREATE INDEX "property_sales_buyerId_idx" ON "public"."property_sales"("buyerId");

-- CreateIndex
CREATE INDEX "property_sales_createdAt_idx" ON "public"."property_sales"("createdAt");

-- CreateIndex
CREATE INDEX "broker_goals_brokerFirmId_idx" ON "public"."broker_goals"("brokerFirmId");

-- CreateIndex
CREATE INDEX "broker_goals_brokerId_idx" ON "public"."broker_goals"("brokerId");

-- CreateIndex
CREATE INDEX "broker_goals_status_idx" ON "public"."broker_goals"("status");

-- CreateIndex
CREATE INDEX "broker_goals_startDate_endDate_idx" ON "public"."broker_goals"("startDate", "endDate");

-- CreateIndex
CREATE UNIQUE INDEX "property_analytics_propertyId_key" ON "public"."property_analytics"("propertyId");

-- CreateIndex
CREATE INDEX "property_analytics_views_idx" ON "public"."property_analytics"("views");

-- CreateIndex
CREATE INDEX "property_analytics_interested_idx" ON "public"."property_analytics"("interested");

-- CreateIndex
CREATE INDEX "files_propertyId_idx" ON "public"."files"("propertyId");

-- CreateIndex
CREATE INDEX "files_chatId_idx" ON "public"."files"("chatId");

-- CreateIndex
CREATE INDEX "favourite_properties_customerId_idx" ON "public"."favourite_properties"("customerId");

-- CreateIndex
CREATE INDEX "favourite_properties_propertyId_idx" ON "public"."favourite_properties"("propertyId");

-- CreateIndex
CREATE INDEX "broker_bids_propertyId_idx" ON "public"."broker_bids"("propertyId");

-- CreateIndex
CREATE INDEX "broker_bids_brokerId_idx" ON "public"."broker_bids"("brokerId");

-- CreateIndex
CREATE INDEX "broker_bids_customerId_idx" ON "public"."broker_bids"("customerId");

-- CreateIndex
CREATE INDEX "broker_bids_createdAt_idx" ON "public"."broker_bids"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "broker_bids_propertyId_brokerId_key" ON "public"."broker_bids"("propertyId", "brokerId");

-- CreateIndex
CREATE INDEX "buyer_bids_propertyId_idx" ON "public"."buyer_bids"("propertyId");

-- CreateIndex
CREATE INDEX "buyer_bids_brokerId_idx" ON "public"."buyer_bids"("brokerId");

-- CreateIndex
CREATE INDEX "buyer_bids_sellerId_idx" ON "public"."buyer_bids"("sellerId");

-- CreateIndex
CREATE INDEX "buyer_bids_createdAt_idx" ON "public"."buyer_bids"("createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "buyer_bids_propertyId_brokerId_key" ON "public"."buyer_bids"("propertyId", "brokerId");

-- CreateIndex
CREATE INDEX "property_documents_propertyId_idx" ON "public"."property_documents"("propertyId");

-- CreateIndex
CREATE INDEX "property_documents_brokerId_idx" ON "public"."property_documents"("brokerId");

-- CreateIndex
CREATE INDEX "property_documents_sellerId_idx" ON "public"."property_documents"("sellerId");

-- CreateIndex
CREATE INDEX "property_documents_buyerId_idx" ON "public"."property_documents"("buyerId");

-- CreateIndex
CREATE INDEX "property_boostings_propertyId_idx" ON "public"."property_boostings"("propertyId");

-- CreateIndex
CREATE INDEX "property_boostings_brokerId_idx" ON "public"."property_boostings"("brokerId");

-- CreateIndex
CREATE INDEX "property_boostings_customerId_idx" ON "public"."property_boostings"("customerId");

-- CreateIndex
CREATE INDEX "property_boostings_status_idx" ON "public"."property_boostings"("status");

-- CreateIndex
CREATE UNIQUE INDEX "property_boosting_plans_stripePriceId_key" ON "public"."property_boosting_plans"("stripePriceId");

-- CreateIndex
CREATE INDEX "templates_brokerFirmId_idx" ON "public"."templates"("brokerFirmId");

-- CreateIndex
CREATE INDEX "templates_brokerId_idx" ON "public"."templates"("brokerId");

-- CreateIndex
CREATE INDEX "templates_type_idx" ON "public"."templates"("type");

-- CreateIndex
CREATE INDEX "favourite_templates_brokerFirmId_idx" ON "public"."favourite_templates"("brokerFirmId");

-- CreateIndex
CREATE INDEX "favourite_templates_brokerId_idx" ON "public"."favourite_templates"("brokerId");

-- CreateIndex
CREATE INDEX "favourite_templates_templateId_idx" ON "public"."favourite_templates"("templateId");

-- CreateIndex
CREATE UNIQUE INDEX "blogs_slug_key" ON "public"."blogs"("slug");

-- CreateIndex
CREATE INDEX "blogs_createdAt_idx" ON "public"."blogs"("createdAt");

-- CreateIndex
CREATE INDEX "broker_schedules_brokerId_idx" ON "public"."broker_schedules"("brokerId");

-- CreateIndex
CREATE INDEX "broker_schedules_date_idx" ON "public"."broker_schedules"("date");

-- CreateIndex
CREATE INDEX "broker_schedules_dayOfWeek_idx" ON "public"."broker_schedules"("dayOfWeek");

-- CreateIndex
CREATE INDEX "bookings_brokerId_idx" ON "public"."bookings"("brokerId");

-- CreateIndex
CREATE INDEX "bookings_propertyId_idx" ON "public"."bookings"("propertyId");

-- CreateIndex
CREATE INDEX "bookings_buyerId_idx" ON "public"."bookings"("buyerId");

-- CreateIndex
CREATE INDEX "bookings_meetingType_idx" ON "public"."bookings"("meetingType");

-- CreateIndex
CREATE UNIQUE INDEX "broker_firm_subscriptions_brokerFirmId_key" ON "public"."broker_firm_subscriptions"("brokerFirmId");

-- CreateIndex
CREATE INDEX "broker_firm_subscriptions_subscriptionStatus_idx" ON "public"."broker_firm_subscriptions"("subscriptionStatus");

-- CreateIndex
CREATE INDEX "broker_firm_subscriptions_expiresAt_idx" ON "public"."broker_firm_subscriptions"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "property_subscriptions_propertyId_key" ON "public"."property_subscriptions"("propertyId");

-- CreateIndex
CREATE INDEX "property_subscriptions_customerId_idx" ON "public"."property_subscriptions"("customerId");

-- CreateIndex
CREATE INDEX "property_subscriptions_propertyId_idx" ON "public"."property_subscriptions"("propertyId");

-- CreateIndex
CREATE INDEX "property_subscriptions_planName_idx" ON "public"."property_subscriptions"("planName");

-- CreateIndex
CREATE INDEX "property_subscriptions_expiresAt_idx" ON "public"."property_subscriptions"("expiresAt");

-- CreateIndex
CREATE INDEX "property_subscription_histories_propertyId_idx" ON "public"."property_subscription_histories"("propertyId");

-- CreateIndex
CREATE INDEX "property_subscription_histories_propertySubscriptionId_idx" ON "public"."property_subscription_histories"("propertySubscriptionId");

-- CreateIndex
CREATE UNIQUE INDEX "property_subscription_histories_propertyId_propertySubscrip_key" ON "public"."property_subscription_histories"("propertyId", "propertySubscriptionPlanId");

-- CreateIndex
CREATE UNIQUE INDEX "broker_firm_subscription_plans_stripePriceId_key" ON "public"."broker_firm_subscription_plans"("stripePriceId");

-- CreateIndex
CREATE UNIQUE INDEX "broker_firm_subscription_plans_slug_key" ON "public"."broker_firm_subscription_plans"("slug");

-- CreateIndex
CREATE INDEX "broker_firm_subscription_plans_status_idx" ON "public"."broker_firm_subscription_plans"("status");

-- CreateIndex
CREATE INDEX "broker_firm_subscription_plans_planName_idx" ON "public"."broker_firm_subscription_plans"("planName");

-- CreateIndex
CREATE UNIQUE INDEX "property_subscription_plan_prices_stripePriceId_key" ON "public"."property_subscription_plan_prices"("stripePriceId");

-- CreateIndex
CREATE UNIQUE INDEX "property_subscription_plans_slug_key" ON "public"."property_subscription_plans"("slug");

-- CreateIndex
CREATE INDEX "payments_customerId_idx" ON "public"."payments"("customerId");

-- CreateIndex
CREATE INDEX "payments_brokerFirmId_idx" ON "public"."payments"("brokerFirmId");

-- CreateIndex
CREATE INDEX "payments_type_idx" ON "public"."payments"("type");

-- CreateIndex
CREATE INDEX "payments_paymentStatus_idx" ON "public"."payments"("paymentStatus");

-- CreateIndex
CREATE INDEX "notifications_userId_idx" ON "public"."notifications"("userId");

-- CreateIndex
CREATE INDEX "notifications_read_idx" ON "public"."notifications"("read");

-- CreateIndex
CREATE INDEX "room_users_roomId_idx" ON "public"."room_users"("roomId");

-- CreateIndex
CREATE INDEX "room_users_userId_idx" ON "public"."room_users"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "room_users_userId_roomId_key" ON "public"."room_users"("userId", "roomId");

-- CreateIndex
CREATE UNIQUE INDEX "rooms_lastMessageId_key" ON "public"."rooms"("lastMessageId");

-- CreateIndex
CREATE INDEX "rooms_creatorId_idx" ON "public"."rooms"("creatorId");

-- CreateIndex
CREATE INDEX "rooms_type_idx" ON "public"."rooms"("type");

-- CreateIndex
CREATE UNIQUE INDEX "chats_brokerBidId_key" ON "public"."chats"("brokerBidId");

-- CreateIndex
CREATE UNIQUE INDEX "chats_buyerBidId_key" ON "public"."chats"("buyerBidId");

-- CreateIndex
CREATE INDEX "chats_roomId_idx" ON "public"."chats"("roomId");

-- CreateIndex
CREATE INDEX "chats_senderId_idx" ON "public"."chats"("senderId");

-- CreateIndex
CREATE INDEX "chats_isRead_idx" ON "public"."chats"("isRead");

-- CreateIndex
CREATE INDEX "chats_createdAt_idx" ON "public"."chats"("createdAt");

-- AddForeignKey
ALTER TABLE "public"."verifications" ADD CONSTRAINT "verifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."admins" ADD CONSTRAINT "admins_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."broker_firms" ADD CONSTRAINT "broker_firms_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."brokers" ADD CONSTRAINT "brokers_workingAreaId_fkey" FOREIGN KEY ("workingAreaId") REFERENCES "public"."Location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."brokers" ADD CONSTRAINT "brokers_brokerFirmId_fkey" FOREIGN KEY ("brokerFirmId") REFERENCES "public"."broker_firms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."brokers" ADD CONSTRAINT "brokers_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."customers" ADD CONSTRAINT "customers_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."broker_firm_settings" ADD CONSTRAINT "broker_firm_settings_brokerFirmId_fkey" FOREIGN KEY ("brokerFirmId") REFERENCES "public"."broker_firms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."tasks" ADD CONSTRAINT "tasks_assignedById_fkey" FOREIGN KEY ("assignedById") REFERENCES "public"."broker_firms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."tasks" ADD CONSTRAINT "tasks_assignedTo_fkey" FOREIGN KEY ("assignedTo") REFERENCES "public"."brokers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."properties" ADD CONSTRAINT "properties_brokerFirmId_fkey" FOREIGN KEY ("brokerFirmId") REFERENCES "public"."broker_firms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."properties" ADD CONSTRAINT "properties_brokerId_fkey" FOREIGN KEY ("brokerId") REFERENCES "public"."brokers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."properties" ADD CONSTRAINT "properties_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "public"."customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."properties" ADD CONSTRAINT "properties_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "public"."customers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."properties" ADD CONSTRAINT "properties_provinceId_fkey" FOREIGN KEY ("provinceId") REFERENCES "public"."Location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."properties" ADD CONSTRAINT "properties_municipalityId_fkey" FOREIGN KEY ("municipalityId") REFERENCES "public"."Location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."properties" ADD CONSTRAINT "properties_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "public"."Location"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Location" ADD CONSTRAINT "Location_parentId_fkey" FOREIGN KEY ("parentId") REFERENCES "public"."Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Coordinates" ADD CONSTRAINT "Coordinates_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "public"."Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_brokers" ADD CONSTRAINT "property_brokers_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_brokers" ADD CONSTRAINT "property_brokers_brokerId_fkey" FOREIGN KEY ("brokerId") REFERENCES "public"."brokers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_brokers" ADD CONSTRAINT "property_brokers_brokerFirmId_fkey" FOREIGN KEY ("brokerFirmId") REFERENCES "public"."broker_firms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_sales" ADD CONSTRAINT "property_sales_bidId_fkey" FOREIGN KEY ("bidId") REFERENCES "public"."broker_bids"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_sales" ADD CONSTRAINT "property_sales_brokerId_fkey" FOREIGN KEY ("brokerId") REFERENCES "public"."brokers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_sales" ADD CONSTRAINT "property_sales_brokerFirmId_fkey" FOREIGN KEY ("brokerFirmId") REFERENCES "public"."broker_firms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_sales" ADD CONSTRAINT "property_sales_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_sales" ADD CONSTRAINT "property_sales_buyerBidId_fkey" FOREIGN KEY ("buyerBidId") REFERENCES "public"."buyer_bids"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."broker_goals" ADD CONSTRAINT "broker_goals_brokerFirmId_fkey" FOREIGN KEY ("brokerFirmId") REFERENCES "public"."broker_firms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."broker_goals" ADD CONSTRAINT "broker_goals_brokerId_fkey" FOREIGN KEY ("brokerId") REFERENCES "public"."brokers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_analytics" ADD CONSTRAINT "property_analytics_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."files" ADD CONSTRAINT "files_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."files" ADD CONSTRAINT "files_chatId_fkey" FOREIGN KEY ("chatId") REFERENCES "public"."chats"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."favourite_properties" ADD CONSTRAINT "favourite_properties_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "public"."customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."favourite_properties" ADD CONSTRAINT "favourite_properties_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."broker_bids" ADD CONSTRAINT "broker_bids_brokerFirmId_fkey" FOREIGN KEY ("brokerFirmId") REFERENCES "public"."broker_firms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."broker_bids" ADD CONSTRAINT "broker_bids_brokerId_fkey" FOREIGN KEY ("brokerId") REFERENCES "public"."brokers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."broker_bids" ADD CONSTRAINT "broker_bids_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "public"."customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."broker_bids" ADD CONSTRAINT "broker_bids_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."broker_bids" ADD CONSTRAINT "broker_bids_selectedBrokerFirmId_fkey" FOREIGN KEY ("selectedBrokerFirmId") REFERENCES "public"."broker_firms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."broker_bids" ADD CONSTRAINT "broker_bids_selectedBrokerId_fkey" FOREIGN KEY ("selectedBrokerId") REFERENCES "public"."brokers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."buyer_bids" ADD CONSTRAINT "buyer_bids_brokerFirmId_fkey" FOREIGN KEY ("brokerFirmId") REFERENCES "public"."broker_firms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."buyer_bids" ADD CONSTRAINT "buyer_bids_brokerId_fkey" FOREIGN KEY ("brokerId") REFERENCES "public"."brokers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."buyer_bids" ADD CONSTRAINT "buyer_bids_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "public"."customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."buyer_bids" ADD CONSTRAINT "buyer_bids_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "public"."customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."buyer_bids" ADD CONSTRAINT "buyer_bids_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."buyer_bids" ADD CONSTRAINT "buyer_bids_selectedBuyerId_fkey" FOREIGN KEY ("selectedBuyerId") REFERENCES "public"."customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_documents" ADD CONSTRAINT "property_documents_brokerId_fkey" FOREIGN KEY ("brokerId") REFERENCES "public"."brokers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_documents" ADD CONSTRAINT "property_documents_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "public"."customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_documents" ADD CONSTRAINT "property_documents_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_documents" ADD CONSTRAINT "property_documents_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "public"."customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_documents" ADD CONSTRAINT "property_documents_brokerFirmId_fkey" FOREIGN KEY ("brokerFirmId") REFERENCES "public"."broker_firms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_boostings" ADD CONSTRAINT "property_boostings_brokerId_fkey" FOREIGN KEY ("brokerId") REFERENCES "public"."brokers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_boostings" ADD CONSTRAINT "property_boostings_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "public"."customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_boostings" ADD CONSTRAINT "property_boostings_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_boostings" ADD CONSTRAINT "property_boostings_subscriptionId_fkey" FOREIGN KEY ("subscriptionId") REFERENCES "public"."property_subscriptions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_boostings" ADD CONSTRAINT "property_boostings_propertyBoostingPlanId_fkey" FOREIGN KEY ("propertyBoostingPlanId") REFERENCES "public"."property_boosting_plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."templates" ADD CONSTRAINT "templates_brokerFirmId_fkey" FOREIGN KEY ("brokerFirmId") REFERENCES "public"."broker_firms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."templates" ADD CONSTRAINT "templates_brokerId_fkey" FOREIGN KEY ("brokerId") REFERENCES "public"."brokers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."favourite_templates" ADD CONSTRAINT "favourite_templates_brokerFirmId_fkey" FOREIGN KEY ("brokerFirmId") REFERENCES "public"."broker_firms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."favourite_templates" ADD CONSTRAINT "favourite_templates_brokerId_fkey" FOREIGN KEY ("brokerId") REFERENCES "public"."brokers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."favourite_templates" ADD CONSTRAINT "favourite_templates_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "public"."templates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."broker_schedules" ADD CONSTRAINT "broker_schedules_brokerId_fkey" FOREIGN KEY ("brokerId") REFERENCES "public"."brokers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_brokerFirmId_fkey" FOREIGN KEY ("brokerFirmId") REFERENCES "public"."broker_firms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_brokerId_fkey" FOREIGN KEY ("brokerId") REFERENCES "public"."brokers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "public"."customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_sellerId_fkey" FOREIGN KEY ("sellerId") REFERENCES "public"."customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."bookings" ADD CONSTRAINT "bookings_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."broker_firm_subscriptions" ADD CONSTRAINT "broker_firm_subscriptions_brokerFirmId_fkey" FOREIGN KEY ("brokerFirmId") REFERENCES "public"."broker_firms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."broker_firm_subscriptions" ADD CONSTRAINT "broker_firm_subscriptions_brokerFirmSubscriptionPlanId_fkey" FOREIGN KEY ("brokerFirmSubscriptionPlanId") REFERENCES "public"."broker_firm_subscription_plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_subscriptions" ADD CONSTRAINT "property_subscriptions_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "public"."customers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_subscriptions" ADD CONSTRAINT "property_subscriptions_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_subscriptions" ADD CONSTRAINT "property_subscriptions_propertySubscriptionPlanId_fkey" FOREIGN KEY ("propertySubscriptionPlanId") REFERENCES "public"."property_subscription_plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_subscriptions" ADD CONSTRAINT "property_subscriptions_subscriptionPlanPriceId_fkey" FOREIGN KEY ("subscriptionPlanPriceId") REFERENCES "public"."property_subscription_plan_prices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_subscription_histories" ADD CONSTRAINT "property_subscription_histories_propertyId_fkey" FOREIGN KEY ("propertyId") REFERENCES "public"."properties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_subscription_histories" ADD CONSTRAINT "property_subscription_histories_propertySubscriptionId_fkey" FOREIGN KEY ("propertySubscriptionId") REFERENCES "public"."property_subscriptions"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_subscription_histories" ADD CONSTRAINT "property_subscription_histories_subscriptionPlanPriceId_fkey" FOREIGN KEY ("subscriptionPlanPriceId") REFERENCES "public"."property_subscription_plan_prices"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_subscription_histories" ADD CONSTRAINT "property_subscription_histories_propertySubscriptionPlanId_fkey" FOREIGN KEY ("propertySubscriptionPlanId") REFERENCES "public"."property_subscription_plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."property_subscription_plan_prices" ADD CONSTRAINT "property_subscription_plan_prices_propertySubscriptionPlan_fkey" FOREIGN KEY ("propertySubscriptionPlanId") REFERENCES "public"."property_subscription_plans"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "payments_customerId_fkey" FOREIGN KEY ("customerId") REFERENCES "public"."customers"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "payments_brokerFirmId_fkey" FOREIGN KEY ("brokerFirmId") REFERENCES "public"."broker_firms"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "payments_propertySubscritionId_fkey" FOREIGN KEY ("propertySubscritionId") REFERENCES "public"."property_subscriptions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "payments_brokerFirmSubscriptionId_fkey" FOREIGN KEY ("brokerFirmSubscriptionId") REFERENCES "public"."broker_firm_subscriptions"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "payments_propertyBoostingId_fkey" FOREIGN KEY ("propertyBoostingId") REFERENCES "public"."property_boostings"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."room_users" ADD CONSTRAINT "room_users_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "public"."rooms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."room_users" ADD CONSTRAINT "room_users_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."rooms" ADD CONSTRAINT "rooms_lastMessageId_fkey" FOREIGN KEY ("lastMessageId") REFERENCES "public"."chats"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."rooms" ADD CONSTRAINT "rooms_creatorId_fkey" FOREIGN KEY ("creatorId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."chats" ADD CONSTRAINT "chats_brokerBidId_fkey" FOREIGN KEY ("brokerBidId") REFERENCES "public"."broker_bids"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."chats" ADD CONSTRAINT "chats_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."chats" ADD CONSTRAINT "chats_roomId_fkey" FOREIGN KEY ("roomId") REFERENCES "public"."rooms"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."chats" ADD CONSTRAINT "chats_buyerBidId_fkey" FOREIGN KEY ("buyerBidId") REFERENCES "public"."buyer_bids"("id") ON DELETE SET NULL ON UPDATE CASCADE;
