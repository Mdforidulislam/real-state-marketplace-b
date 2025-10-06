import { FileService } from '@/helper/file.service';
import { PrismaService } from '@/helper/prisma.service';
import { ApiError } from '@/utils/api_error';
import { PrismaHelperService } from '@/utils/is_existance';
import { HttpStatus, Injectable } from '@nestjs/common';
import { PaymentType, PropertyStatus, Role } from '@prisma/client';
import {
  eachDayOfInterval,
  endOfDay,
  endOfMonth,
  format,
  startOfDay,
  startOfMonth,
  subDays,
  subMonths,
} from 'date-fns';
import { Request } from 'express';
import { DashboardData } from './analytics.interface';

@Injectable()
export class AnalyticsService {
  constructor(
    private prisma: PrismaService,
    private prismaHelper: PrismaHelperService,
    private fileService: FileService,
  ) {}

  async adminOverview(query: Record<string, any>) {
    const [
      propertyCount,
      brokersCount,
      brokerFirmsCount,
      advertisementsCount,
      propertyAnalyticsCount,
      newUsersCount,
      adsCount,
      newBrokerUsersCount,
      boostingPaymentCount,
      brokerFirmPaymentCount,
      propertyPaymentCount,
    ] = await Promise.all([
      this.prisma.property.count({
        where: {
          createdAt: {
            gte: query.startDate,
            lte: query.endDate,
          },
        },
      }),
      this.prisma.broker.count({
        where: {
          createdAt: {
            gte: query.startDate,
            lte: query.endDate,
          },
        },
      }),
      this.prisma.brokerFirm.count({
        where: {
          createdAt: {
            gte: query.startDate,
            lte: query.endDate,
          },
        },
      }),
      this.prisma.propertyBoosting.count({
        where: {
          createdAt: {
            gte: query.startDate,
            lte: query.endDate,
          },
        },
      }),
      this.prisma.propertyAnalytics.count({
        where: {
          createdAt: {
            gte: query.startDate,
            lte: query.endDate,
          },
        },
      }),
      this.prisma.user.count({
        where: {
          createdAt: {
            gte: query.startDate,
            lte: query.endDate,
          },
        },
      }),
      this.prisma.propertyBoosting.count({
        where: {
          status: 'PENDING',
          createdAt: {
            gte: query.startDate,
            lte: query.endDate,
          },
        },
      }),
      this.prisma.user.count({
        where: {
          role: Role.BROKER,
          createdAt: {
            gte: query.startDate,
            lte: query.endDate,
          },
        },
      }),
      this.prisma.payment.count({
        where: {
          type: PaymentType.BOOSTING,
          createdAt: {
            gte: query.startDate,
            lte: query.endDate,
          },
        },
      }),
      this.prisma.payment.count({
        where: {
          type: PaymentType.BROKER_FIRM,
          createdAt: {
            gte: query.startDate,
            lte: query.endDate,
          },
        },
      }),
      this.prisma.payment.count({
        where: {
          type: PaymentType.PROPERTY,
          createdAt: {
            gte: query.startDate,
            lte: query.endDate,
          },
        },
      }),
    ]);

    return {
      propertyCount,
      advertisementsCount,
      brokersCount,
      brokerFirmsCount,
      propertyAnalyticsCount,
      newUsersCount,
      adsCount,
      newBrokerUsersCount,
      boostingPaymentCount,
      brokerFirmPaymentCount,
      propertyPaymentCount,
    };
  }

  async adminEconomic(query: Record<string, any>) {
    // geting DateTimehere

    console.log(`see query`, query);

    const now = new Date();
    const thisMonthStart = startOfMonth(now);
    const thisMonthEnd = endOfMonth(now);
    const lastMonthStart = startOfMonth(subMonths(now, 1));
    const lastMonthEnd = endOfMonth(subMonths(now, 1));

    // Total revenue (this month)
    const currentMonthRevenue = await this.prisma.payment.aggregate({
      where: {
        paymentDate: { gte: thisMonthStart, lte: thisMonthEnd },
        paymentStatus: 'SUCCEEDED',
      },
      _sum: { amount: true },
    });

    // Last month revenue
    const lastMonthRevenue = await this.prisma.payment.aggregate({
      where: {
        paymentDate: { gte: lastMonthStart, lte: lastMonthEnd },
        paymentStatus: 'SUCCEEDED',
      },
      _sum: { amount: true },
    });

    // Average profit (monthly)
    const allRevenue = await this.prisma.payment.aggregate({
      where: { paymentStatus: 'SUCCEEDED' },
      _avg: { amount: true },
    });

    // Pending payment
    const pending = await this.prisma.payment.aggregate({
      where: { paymentStatus: 'PROCESSING' },
      _sum: { amount: true },
      _count: { _all: true },
    });

    // Active Subscriptions
    // const activeSubs = await this.prisma.subscription.findMany({
    //   where: {
    //     subscriptionStatus: 'ACTIVE',
    //   },
    //   include: { payments: true },
    // });

    // const monthlyIncome = activeSubs.reduce((acc, sub) => {
    //   const total = sub.payments.reduce((sum, p) => sum + p.amount, 0);
    //   return acc + total;
    // }, 0);

    // Daily revenue (current month)
    const dayList = eachDayOfInterval({
      start: thisMonthStart,
      end: thisMonthEnd,
    });
    const paymentsThisMonth = await this.prisma.payment.findMany({
      where: {
        paymentDate: { gte: thisMonthStart, lte: thisMonthEnd },
        paymentStatus: 'SUCCEEDED',
      },
    });

    const dailyMap = new Map<string, number>();
    for (const p of paymentsThisMonth) {
      const day = format(new Date(p.paymentDate), 'yyyy-MM-dd');
      dailyMap.set(day, (dailyMap.get(day) || 0) + p.amount);
    }

    const revenueAndProfit = dayList.map((d) => {
      const key = format(d, 'yyyy-MM-dd');
      return {
        dayName: format(d, 'EEE dd'),
        everyDayIncome: dailyMap.get(key) || 0,
      };
    });

    // Revenue sources breakdown
    const [subRevenue, adRevenue, premiumRevenue] = await Promise.all([
      this.prisma.payment.aggregate({
        // where: { subscriptionId: { not: null }, paymentStatus: 'SUCCEEDED' },
        _sum: { amount: true },
      }),
      this.prisma.payment.aggregate({
        where: { subscriptionPlanId: null, paymentStatus: 'SUCCEEDED' },
        _sum: { amount: true },
      }),
      this.prisma.payment.aggregate({
        where: {
          subscriptionPlanId: null,
          // subscriptionId: null,
          paymentStatus: 'SUCCEEDED',
        },
        _sum: { amount: true },
      }),
    ]);

    return {
      totalRevenue: {
        monthRevenue: currentMonthRevenue._sum.amount || 0,
        fromLastMonth:
          (currentMonthRevenue._sum.amount || 0) -
          (lastMonthRevenue._sum.amount || 0),
      },
      averageProfit: allRevenue._avg.amount || 0,
      pendingPayment: {
        totalPayment: pending._sum.amount || 0,
        totalInvoice: pending._count._all || 0,
      },
      activeSubscription: {
        // totalSubscription: activeSubs.length,
        // monthlyIncome,
      },
      revenueAndProfit,
      revenueSources: {
        subscriptions: subRevenue._sum.amount || 0,
        advertisingFee: adRevenue._sum.amount || 0,
        premiumFeatures: premiumRevenue._sum.amount || 0,
      },
    };
  }

  async findinBrokerAndBrokerFirm(user: any) {
    if (user.role === 'broker') {
      const broker = await this.prisma.broker.findUnique({
        where: { userId: user.id },
        select: { id: true },
      });
      return { brokerId: broker?.id };
    }

    if (user.role === 'brokerFirm') {
      const firm = await this.prisma.brokerFirm.findUnique({
        where: { userId: user.id },
        select: { id: true },
      });
      return { brokerFirmId: firm?.id };
    }

    return {};
  }

  async commonOverview(query: Record<string, any>, req: any) {
    const user = req?.user;
    const { brokerName, customerName } = query;

    const { brokerId, brokerFirmId } =
      await this.findinBrokerAndBrokerFirm(user);

    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    // ---------- Step 1: Search Filters ----------
    const searchFilters: { brokerId?: string; customerId?: string } = {};

    if (brokerName) {
      const broker = await this.prisma.broker.findFirst({
        where: {
          fullName: { contains: brokerName, mode: 'insensitive' },
          ...(brokerFirmId ? { brokerFirmId } : {}),
        },
        select: { id: true },
      });
      if (broker) searchFilters.brokerId = broker.id;
    }

    if (customerName) {
      const customer = await this.prisma.customer.findFirst({
        where: {
          fullName: { contains: customerName, mode: 'insensitive' },
        },
        select: { id: true },
      });
      if (customer) searchFilters.customerId = customer.id;
    }

    // ---------- Step 2: Dynamic Filters ----------
    const propertyWhere: any = {};
    const incomeWhere: any = {};

    // Base filters from role
    if (user.role === 'brokerFirm' && brokerFirmId) {
      propertyWhere.brokerFirmId = brokerFirmId;
      incomeWhere.brokerFirmId = brokerFirmId;
    }

    if (user.role === 'broker' && brokerId) {
      propertyWhere.brokerId = brokerId;
      incomeWhere.brokerId = brokerId;
    }

    if (user.role === 'customer') {
      propertyWhere.customerId = user.id;
      incomeWhere.customerId = user.id;
    }

    // Append optional search filters
    if (searchFilters.brokerId) propertyWhere.brokerId = searchFilters.brokerId;
    if (searchFilters.customerId)
      propertyWhere.customerId = searchFilters.customerId;

    // ---------- Step 3: Query Transaction ----------
    const [totalLeads, activeBusiness, monthlyIncome] =
      await this.prisma.$transaction([
        // Count all matched properties
        this.prisma.property.count({ where: propertyWhere }),

        // Count ACTIVE ones
        this.prisma.property.count({
          where: {
            ...propertyWhere,
            status: 'FOR_SALE',
          },
        }),

        // Monthly income = sum of price from createdAt this month
        this.prisma.property.aggregate({
          where: {
            ...incomeWhere,
            createdAt: { gte: firstDayOfMonth },
          },
          _sum: {
            price: true,
          },
        }),
      ]);

    // ---------- Step 4: Return Final Overview ----------
    return {
      brokerFirmAndBrokerOverView: {
        totalLeads,
        activeBusiness,
        monthlyIncome: monthlyIncome._sum.price ?? 0,
        unReadmessage: 0,
      },
    };
  }

  async getBrokerFirmProfit(
    brokerFirmId: string,
    startDate: Date,
    endDate: Date,
  ) {
    const sales = await this.prisma.propertySale.findMany({
      where: {
        brokerFirmId,
        createdAt: { gte: startDate, lte: endDate },
      },
      select: {
        price: true,
        brokerCommisionType: true,
        brokerCommissionPrice: true,
      },
    });

    const totalProfit = sales.reduce((acc, sale) => {
      let profit = sale.price;

      if (sale.brokerCommisionType === 'PERCENTAGE') {
        profit = sale.price - sale.price * (sale.brokerCommissionPrice / 100);
      } else if (sale.brokerCommisionType === 'FIXED') {
        profit = sale.price - sale.brokerCommissionPrice;
      }

      return acc + profit;
    }, 0);

    return totalProfit;
  }

  async brokerFirmOverview(req: Request) {
    const user: any = req?.user;

    // Check if broker firm exists
    const isBrokerFirmExists = await this.prisma.brokerFirm.findUnique({
      where: { userId: user?.id },
    });

    if (!isBrokerFirmExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `Broker firm not found`);
    }

    // Last 30 days range
    const startDate = startOfDay(subDays(new Date(), 30));
    const endDate = endOfDay(new Date());

    const [
      brokersCount,
      totalSales,
      avgSales,
      advertisementsCount,
      chatsCount,
    ] = await Promise.all([
      this.prisma.broker.count({
        where: {
          brokerFirmId: isBrokerFirmExists.id,
          createdAt: { gte: startDate, lte: endDate },
        },
      }),

      this.prisma.propertySale.aggregate({
        where: {
          brokerFirmId: isBrokerFirmExists.id,
          createdAt: { gte: startDate, lte: endDate },
        },
        _sum: { price: true },
      }),

      this.prisma.propertySale.aggregate({
        where: {
          brokerFirmId: isBrokerFirmExists.id,
          createdAt: { gte: startDate, lte: endDate },
        },
        _avg: { price: true },
      }),

      this.prisma.property.count({
        where: {
          brokerFirmId: isBrokerFirmExists.id,
          createdAt: { gte: startDate, lte: endDate },
          status: PropertyStatus.FOR_SALE,
        },
      }),

      this.prisma.chat.count({
        where: {
          room: {
            participants: { some: { userId: isBrokerFirmExists.userId } },
          },
          createdAt: { gte: startDate, lte: endDate },
        },
      }),
    ]);

    return {
      brokersCount,
      totalSalesCount: totalSales._sum.price ?? 0,
      totalAvgSalesCount: avgSales._avg.price ?? 0,
      advertisementsCount,
      chatsCount,
      totalProfitCount: await this.getBrokerFirmProfit(
        isBrokerFirmExists?.id,
        startDate,
        endDate,
      ),
    };
  }

  async getBrokerProfit(brokerId: string, startDate: Date, endDate: Date) {
    const sales = await this.prisma.propertySale.findMany({
      where: {
        brokerId,
        createdAt: { gte: startDate, lte: endDate },
      },
      select: {
        price: true,
        brokerCommisionType: true,
        brokerCommissionPrice: true,
      },
    });

    const totalProfit = sales.reduce((acc, sale) => {
      let profit = sale.price;

      if (sale.brokerCommisionType === 'PERCENTAGE') {
        profit = sale.price - sale.price * (sale.brokerCommissionPrice / 100);
      } else if (sale.brokerCommisionType === 'FIXED') {
        profit = sale.price - sale.brokerCommissionPrice;
      }

      return acc + profit;
    }, 0);

    return totalProfit;
  }

  async brokerOverview(req: Request) {
    const user: any = req?.user;

    // Check if broker exists
    const isBrokerExists = await this.prisma.broker.findUnique({
      where: { userId: user?.id },
    });

    if (!isBrokerExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `Broker not found`);
    }

    // Last 30 days
    const startDate = startOfDay(subDays(new Date(), 30));
    const endDate = endOfDay(new Date());

    const [totalSales, avgSales, advertisementsCount, chatsCount] =
      await Promise.all([
        this.prisma.propertySale.aggregate({
          where: {
            brokerId: isBrokerExists.id,
            createdAt: { gte: startDate, lte: endDate },
          },
          _sum: { price: true },
        }),

        this.prisma.propertySale.aggregate({
          where: {
            brokerId: isBrokerExists.id,
            createdAt: { gte: startDate, lte: endDate },
          },
          _avg: { price: true },
        }),

        this.prisma.property.count({
          where: {
            brokerId: isBrokerExists.id,
            createdAt: { gte: startDate, lte: endDate },
            status: PropertyStatus.FOR_SALE,
          },
        }),

        this.prisma.chat.count({
          where: {
            room: { participants: { some: { userId: isBrokerExists.userId } } },
            createdAt: { gte: startDate, lte: endDate },
          },
        }),
      ]);

    return {
      totalSalesCount: totalSales._sum.price ?? 0,
      totalAvgSalesCount: avgSales._avg.price ?? 0,
      advertisementsCount,
      chatsCount,
      totalProfitCount: await this.getBrokerProfit(
        isBrokerExists?.id,
        startDate,
        endDate,
      ),
    };
  }

  async brokerLeads(req: Request) {
    const user = req.user as any;

    const broker = await this.prisma.broker.findUnique({
      where: { userId: user.id },
      select: { workingArea: true },
    });

    if (!broker)
      throw new ApiError(HttpStatus.UNAUTHORIZED, 'no broker found ');

    const [totalLeads, activeBusiness, unreadMessageCount] = await Promise.all([
      this.prisma.property.count({
        where: {
          AND: [
            { OR: [{ broker: { userId: user.id } }, { brokerId: null }] },
            {
              municipalityId: broker.workingArea.id,
            },
          ],
        },
      }),
      this.prisma.brokerBid.count({
        where: { broker: { userId: user.id }, status: 'APPROVED' },
      }),
      this.prisma.chat.count({
        where: {
          isRead: false,
          room: {
            participants: { some: { userId: user.id } },
            chats: { some: { senderId: { not: user.id } } },
          },
        },
      }),
    ]);

    console.log(totalLeads);
    return { totalLeads, activeBusiness, unreadMessageCount };
  }

  async brokerSalesGraph(req: Request) {
    const user = req.user as any;

    const [salesStats, avgPrices] = await Promise.all([
      this.prisma.$queryRaw<{ month: string; dealCount: number }[]>`
      SELECT 
        TO_CHAR(DATE_TRUNC('month', "createdAt"), 'YYYY-MM') AS month,
        COUNT(*) AS "dealCount"
      FROM "property_sales"
      WHERE "createdAt" IS NOT NULL 
        AND "brokerId" = ${user.id}
      GROUP BY DATE_TRUNC('month', "createdAt")
      ORDER BY month ASC
    `,
      this.prisma.$queryRaw<{ month: string; avgPrice: number }[]>`
      SELECT 
        TO_CHAR(DATE_TRUNC('month', "createdAt"), 'YYYY-MM') AS month,
        ROUND(AVG("price")::numeric, 2) AS "avgPrice"
      FROM "property_sales"
      WHERE "createdAt" IS NOT NULL 
        AND "price" > 0 
        AND "brokerId" = ${user.id}
      GROUP BY DATE_TRUNC('month', "createdAt")
      ORDER BY month ASC
    `,
    ]);

    const response: DashboardData = {
      salesStats: salesStats.map((r) => ({
        month: r.month,
        dealCount: r.dealCount,
      })),
      averagePrices: avgPrices.map((r) => ({
        month: r.month,
        avgPrice: r.avgPrice,
      })),
    };

    return response;
  }
}
