import prisma from "../../config/prisma";

export async function getDashboardStats() {
  const totalUsers = await prisma.user.count();

  const activeUsers = await prisma.user.count({
    where: {
      isActive: true,
    },
  });

  const inactiveUsers = await prisma.user.count({
    where: {
      isActive: false,
    },
  });

  const today = new Date();

  today.setHours(0, 0, 0, 0);

  const todayLogins = await prisma.loginHistory.count({
    where: {
      loginTime: {
        gte: today,
      },
      success: true,
    },
  });

  const newUsersToday = await prisma.user.count({
    where: {
      createdAt: {
        gte: today,
      },
    },
  });

  return {
    totalUsers,
    activeUsers,
    inactiveUsers,
    todayLogins,
    newUsersToday,
  };
}
export async function getRecentLogins() {
  return prisma.loginHistory.findMany({
    orderBy: {
      loginTime: "desc",
    },

    take: 10,

    include: {
      user: {
        select: {
          username: true,
          displayName: true,
        },
      },
    },
  });
}
export async function getAllLoginHistory() {
  return prisma.loginHistory.findMany({
    orderBy: {
      loginTime: "desc",
    },

    take: 100,

    include: {
      user: {
        select: {
          username: true,
          displayName: true,
        },
      },
    },
  });
}
