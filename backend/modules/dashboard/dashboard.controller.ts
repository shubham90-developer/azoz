import type { NextFunction, Request, Response } from "express";
import { Enquiry } from "../enquiries/enquiry.model";
import { Service } from "../services/model";
import { TestimonialSection } from "../testimonial/testimonial.model";
import { BlogSection } from "../blog/blog.model";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const STATUSES = ["new", "contacted", "in_progress", "closed"] as const;

// GET /dashboard/stats  (admin only) — everything the dashboard needs in one call
export const getDashboardStats = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const now = new Date();
    const y = now.getUTCFullYear();
    const m = now.getUTCMonth();
    const startThisMonth = new Date(Date.UTC(y, m, 1));
    const startLastMonth = new Date(Date.UTC(y, m - 1, 1));
    const start12 = new Date(Date.UTC(y, m - 11, 1));

    const [
      total,
      thisMonth,
      lastMonth,
      statusAgg,
      languageAgg,
      monthlyAgg,
      serviceAgg,
      recent,
      servicesCount,
      testimonialDoc,
      blogDoc,
    ] = await Promise.all([
      Enquiry.countDocuments(),
      Enquiry.countDocuments({ createdAt: { $gte: startThisMonth } }),
      Enquiry.countDocuments({
        createdAt: { $gte: startLastMonth, $lt: startThisMonth },
      }),
      Enquiry.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Enquiry.aggregate([{ $group: { _id: "$language", count: { $sum: 1 } } }]),
      Enquiry.aggregate([
        { $match: { createdAt: { $gte: start12 } } },
        {
          $group: {
            _id: { y: { $year: "$createdAt" }, m: { $month: "$createdAt" } },
            count: { $sum: 1 },
          },
        },
      ]),
      Enquiry.aggregate([
        { $group: { _id: "$service", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
      ]),
      Enquiry.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .select("name companyName email service language status createdAt")
        .lean(),
      Service.countDocuments(),
      TestimonialSection.findOne().select("testimonials").lean(),
      BlogSection.findOne().select("articles.status").lean(),
    ]);

    const byStatus: Record<string, number> = {};
    STATUSES.forEach((s) => (byStatus[s] = 0));
    statusAgg.forEach((r: { _id: string; count: number }) => {
      if (r._id) byStatus[r._id] = r.count;
    });

    const byLanguage: Record<string, number> = { en: 0, ar: 0 };
    languageAgg.forEach((r: { _id: string; count: number }) => {
      if (r._id) byLanguage[r._id] = r.count;
    });

    // always 12 entries, oldest -> newest, zero-filled
    const monthly = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(Date.UTC(y, m - 11 + i, 1));
      const found = monthlyAgg.find(
        (r: { _id: { y: number; m: number }; count: number }) =>
          r._id.y === d.getUTCFullYear() && r._id.m === d.getUTCMonth() + 1,
      );
      return {
        label: `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(2)}`,
        count: found?.count ?? 0,
      };
    });

    const articles = ((blogDoc as any)?.articles ?? []) as {
      status?: string;
    }[];

    res.json({
      success: true,
      data: {
        enquiries: {
          total,
          thisMonth,
          lastMonth,
          byStatus,
          byLanguage,
          monthly,
          topServices: serviceAgg
            .filter((r: { _id: string }) => r._id)
            .map((r: { _id: string; count: number }) => ({
              name: r._id,
              count: r.count,
            })),
          recent,
        },
        content: {
          services: servicesCount,
          testimonials: ((testimonialDoc as any)?.testimonials ?? []).length,
          articles: articles.length,
          publishedArticles: articles.filter((a) => a.status === "published")
            .length,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
