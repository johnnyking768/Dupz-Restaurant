import { PrismaClient, Role } from "@prisma/client";
import {
  chatSessions,
  coupons,
  deliveryZones,
  demoOrders,
  demoReservations,
  demoUsers,
  menuItems,
  settings,
  staff,
  tables,
} from "../src/lib/data";
import { slugify } from "../src/lib/utils";

const prisma = new PrismaClient();

async function main() {
  await prisma.chatMessage.deleteMany();
  await prisma.chatSession.deleteMany();
  await prisma.loyaltyTransaction.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.reservation.deleteMany();
  await prisma.review.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.category.deleteMany();
  await prisma.address.deleteMany();
  await prisma.staffShift.deleteMany();
  await prisma.staffProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.restaurantTable.deleteMany();
  await prisma.deliveryZone.deleteMany();
  await prisma.restaurantSetting.deleteMany();

  const categories = [...new Set(menuItems.map((item) => item.category))];
  for (const [index, name] of categories.entries()) {
    await prisma.category.create({ data: { name, sortOrder: index } });
  }

  for (const table of tables) {
    await prisma.restaurantTable.create({ data: table });
  }

  for (const user of demoUsers) {
    await prisma.user.create({
      data: {
        id: user.id,
        name: user.name,
        email: user.email,
        passwordHash: user.password,
        role: user.role as Role,
        phone: user.phone,
        image: user.avatar,
        loyaltyPoints: user.loyaltyPoints,
        tier: user.tier,
        notificationPrefs: user.notificationPrefs,
        addresses: {
          create: user.addresses.map((address) => ({
            id: address.id,
            label: address.label,
            line1: address.line1,
            city: address.city,
            state: address.state,
            postalCode: address.postalCode,
            isDefault: Boolean(address.default),
          })),
        },
      },
    });
  }

  for (const member of staff) {
    const user = demoUsers.find((candidate) => candidate.email === member.email);
    if (!user) continue;
    await prisma.staffProfile.create({
      data: {
        userId: user.id,
        title: member.activity,
        phone: member.phone,
      },
    });
  }

  for (const item of menuItems) {
    const category = await prisma.category.findUniqueOrThrow({ where: { name: item.category } });
    await prisma.menuItem.create({
      data: {
        id: item.id,
        categoryId: category.id,
        name: item.name,
        slug: item.slug || slugify(item.name),
        description: item.description,
        longDescription: item.longDescription,
        price: item.price,
        rating: item.rating,
        reviewCount: item.reviews,
        image: item.image,
        ingredients: item.ingredients,
        dietary: item.dietary,
        calories: item.calories,
        spiceLevel: item.spiceLevel ?? 0,
        prepMinutes: item.prepMinutes,
        popular: Boolean(item.popular),
        featured: Boolean(item.featured),
        isNew: Boolean(item.new),
        available: item.available ?? true,
      },
    });
  }

  for (const coupon of coupons) {
    await prisma.coupon.create({
      data: {
        id: coupon.id,
        code: coupon.code,
        type: coupon.type,
        value: coupon.value,
        expiresAt: new Date(coupon.expiresAt),
        usageLimit: coupon.usageLimit,
        used: coupon.used,
        minOrderValue: coupon.minOrderValue,
        active: coupon.active,
      },
    });
  }

  for (const zone of deliveryZones) {
    await prisma.deliveryZone.create({
      data: {
        id: zone.id,
        name: zone.name,
        fee: zone.fee,
        etaMinutes: zone.etaMinutes,
        minimumOrder: zone.minimumOrder,
      },
    });
  }

  for (const order of demoOrders) {
    await prisma.order.create({
      data: {
        id: order.id,
        userId: order.userId,
        type: order.type,
        status: order.status,
        subtotal: order.subtotal,
        tax: order.tax,
        deliveryFee: order.deliveryFee,
        tip: order.tip,
        discount: order.discount,
        total: order.total,
        scheduledFor: new Date(order.scheduledFor),
        etaMinutes: order.etaMinutes,
        paymentStatus: order.paymentStatus,
        paymentProvider: order.paymentProvider,
        deliveryLatitude: order.deliveryLocation?.lat,
        deliveryLongitude: order.deliveryLocation?.lng,
        driverName: order.deliveryLocation?.driverName,
        items: {
          create: order.items.map((item) => ({
            menuItemId: item.menuItemId,
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            customizations: item.customizations,
          })),
        },
      },
    });
  }

  for (const reservation of demoReservations) {
    await prisma.reservation.create({
      data: {
        id: reservation.id,
        userId: reservation.userId,
        tableId: reservation.tableId,
        date: new Date(`${reservation.date}T00:00:00.000Z`),
        time: reservation.time,
        partySize: reservation.partySize,
        status: reservation.status,
        requests: reservation.requests,
      },
    });
  }

  for (const session of chatSessions) {
    await prisma.chatSession.create({
      data: {
        id: session.id,
        userId: session.userId,
        customerName: session.customerName,
        email: session.email,
        status: session.status,
        assignedAgent: session.assignedAgent,
        messages: {
          create: session.messages.map((message) => ({
            id: message.id,
            sender: message.sender,
            senderName: message.senderName,
            body: message.body,
            createdAt: new Date(message.createdAt),
          })),
        },
      },
    });
  }

  await prisma.restaurantSetting.create({
    data: {
      id: "settings",
      name: settings.name,
      phone: settings.phone,
      email: settings.email,
      address: settings.address,
      hours: settings.hours,
      taxRate: settings.taxRate,
      deliveryRadiusMiles: settings.deliveryRadiusMiles,
      mapEmbed: settings.mapEmbed,
    },
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
