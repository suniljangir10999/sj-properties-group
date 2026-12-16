"use server";

import { createHash } from "crypto";
import { revalidatePath } from "next/cache";
import { createServerSupabaseClient } from "./supabase/server";
import type {
  Property,
  BuyerRequirement,
  Enquiry,
  CommissionDeal,
  PropertyReport,
} from "./constants";
import {
  INITIAL_PROPERTIES,
  INITIAL_REQUIREMENTS,
  INITIAL_ENQUIRIES,
  INITIAL_COMMISSION_DEALS,
  INITIAL_REPORTS,
} from "./seed-data";

function mapDbProperty(row: Record<string, unknown>): Property {
  return {
    id: String(row.id),
    title: String(row.title),
    category: row.category as Property["category"],
    subcategory: String(row.subcategory),
    transactionType: row.transaction_type as Property["transactionType"],
    priceINR: Number(row.price_inr),
    areaValue: Number(row.area_value),
    areaUnit: String(row.area_unit),
    state: String(row.state),
    district: String(row.district),
    tehsil: String(row.tehsil),
    locality: String(row.locality),
    postedBy: String(row.posted_by),
    sellerName: String(row.seller_name),
    sellerPhone: String(row.seller_phone),
    sellerEmail: row.seller_email ? String(row.seller_email) : undefined,
    verified: Boolean(row.verified),
    status: String(row.status),
    views: Number(row.views || 0),
    createdAt: String(row.created_at || "").slice(0, 10),
    lat: Number(row.lat || 26.9124),
    lng: Number(row.lng || 75.7873),
    gradient: String(
      row.gradient || "from-[#0F5132] via-emerald-700 to-amber-700"
    ),
    description: String(row.description),
    images: Array.isArray(row.images) ? (row.images as string[]) : [],
    specificDetails:
      (row.specific_details as Record<string, string>) || {},
  };
}

export async function getMarketplaceData() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      isSupabaseConnected: false,
      properties: INITIAL_PROPERTIES,
      requirements: INITIAL_REQUIREMENTS,
      enquiries: INITIAL_ENQUIRIES,
      commissionDeals: INITIAL_COMMISSION_DEALS,
      reports: INITIAL_REPORTS,
    };
  }

  try {
    const [propsRes, reqsRes, enqRes, dealsRes, repRes] = await Promise.all([
      supabase
        .from("properties")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("buyer_requirements")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("enquiries")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("commission_deals")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("property_reports")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    const properties =
      propsRes.data && propsRes.data.length > 0
        ? propsRes.data.map(mapDbProperty)
        : INITIAL_PROPERTIES;

    const requirements: BuyerRequirement[] =
      reqsRes.data && reqsRes.data.length > 0
        ? reqsRes.data.map((r) => ({
            id: r.id,
            buyerName: r.buyer_name,
            district: r.district,
            tehsil: r.tehsil,
            category: r.category,
            subcategory: r.subcategory,
            transactionType: r.transaction_type,
            areaNeeded: r.area_needed,
            budgetINR: Number(r.budget_inr),
            notes: r.notes,
            postedDate: r.posted_date,
            status: r.status,
            pitchesCount: r.pitches_count,
          }))
        : INITIAL_REQUIREMENTS;

    const enquiries: Enquiry[] =
      enqRes.data && enqRes.data.length > 0
        ? enqRes.data.map((e) => ({
            id: e.id,
            propertyId: e.property_id,
            propertyTitle: e.property_title,
            buyerName: e.buyer_name,
            buyerPhone: e.buyer_phone,
            sellerName: e.seller_name,
            channel: e.channel,
            commissionAgreed: e.commission_agreed,
            status: e.status,
            date: e.date,
          }))
        : INITIAL_ENQUIRIES;

    const commissionDeals: CommissionDeal[] =
      dealsRes.data && dealsRes.data.length > 0
        ? dealsRes.data.map((d) => ({
            id: d.id,
            propertyId: d.property_id,
            propertyTitle: d.property_title,
            buyerName: d.buyer_name,
            sellerName: d.seller_name,
            dealAmountINR: Number(d.deal_amount_inr),
            commissionRate: Number(d.commission_rate),
            commissionINR: Number(d.commission_inr),
            agreementSigned: d.agreement_signed,
            bypassProtectionActive: d.bypass_protection_active,
            paymentStatus: d.payment_status,
            date: d.date,
          }))
        : INITIAL_COMMISSION_DEALS;

    const reports: PropertyReport[] =
      repRes.data && repRes.data.length > 0
        ? repRes.data.map((rep) => ({
            id: rep.id,
            propertyId: rep.property_id,
            reason: rep.reason,
            reportedBy: rep.reported_by,
            status: rep.status,
          }))
        : INITIAL_REPORTS;

    return {
      isSupabaseConnected: true,
      properties,
      requirements,
      enquiries,
      commissionDeals,
      reports,
    };
  } catch {
    return {
      isSupabaseConnected: false,
      properties: INITIAL_PROPERTIES,
      requirements: INITIAL_REQUIREMENTS,
      enquiries: INITIAL_ENQUIRIES,
      commissionDeals: INITIAL_COMMISSION_DEALS,
      reports: INITIAL_REPORTS,
    };
  }
}

export async function createPropertyAction(property: Property) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: true, persisted: false };

  const { error } = await supabase.from("properties").insert({
    id: property.id,
    title: property.title,
    category: property.category,
    subcategory: property.subcategory,
    transaction_type: property.transactionType,
    price_inr: property.priceINR,
    area_value: property.areaValue,
    area_unit: property.areaUnit,
    state: property.state,
    district: property.district,
    tehsil: property.tehsil,
    locality: property.locality,
    posted_by: property.postedBy,
    seller_name: property.sellerName,
    seller_phone: property.sellerPhone,
    seller_email: property.sellerEmail || null,
    verified: property.verified,
    status: property.status,
    views: property.views,
    lat: property.lat,
    lng: property.lng,
    gradient: property.gradient,
    description: property.description,
    images: property.images || [],
    specific_details: property.specificDetails,
  });

  revalidatePath("/");
  return { ok: !error, persisted: !error, error: error?.message };
}

export async function updatePropertyStatusAction(id: string, status: string) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: true, persisted: false };

  const { error } = await supabase
    .from("properties")
    .update({ status })
    .eq("id", id);

  revalidatePath("/");
  return { ok: !error, persisted: !error, error: error?.message };
}

export async function updatePropertyAction(
  id: string,
  updates: {
    title: string;
    priceINR: number;
    areaValue: number;
    locality: string;
    description: string;
  }
) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: true, persisted: false };

  const { error } = await supabase
    .from("properties")
    .update({
      title: updates.title,
      price_inr: updates.priceINR,
      area_value: updates.areaValue,
      locality: updates.locality,
      description: updates.description,
    })
    .eq("id", id);

  revalidatePath("/");
  return { ok: !error, persisted: !error, error: error?.message };
}

export async function deletePropertyAction(id: string) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: true, persisted: false };

  const { error } = await supabase.from("properties").delete().eq("id", id);

  revalidatePath("/");
  return { ok: !error, persisted: !error, error: error?.message };
}

export async function togglePropertyVerifyAction(
  id: string,
  verified: boolean
) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: true, persisted: false };

  const { error } = await supabase
    .from("properties")
    .update({ verified })
    .eq("id", id);

  revalidatePath("/");
  return { ok: !error, persisted: !error, error: error?.message };
}

export async function createRequirementAction(req: BuyerRequirement) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: true, persisted: false };

  const { error } = await supabase.from("buyer_requirements").insert({
    id: req.id,
    buyer_name: req.buyerName,
    district: req.district,
    tehsil: req.tehsil,
    category: req.category,
    subcategory: req.subcategory,
    transaction_type: req.transactionType,
    area_needed: req.areaNeeded,
    budget_inr: req.budgetINR,
    notes: req.notes,
    status: req.status,
    pitches_count: req.pitchesCount,
    posted_date: req.postedDate,
  });

  revalidatePath("/");
  return { ok: !error, persisted: !error, error: error?.message };
}

export async function pitchRequirementAction(
  id: string,
  newPitchesCount: number
) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: true, persisted: false };

  const { error } = await supabase
    .from("buyer_requirements")
    .update({ pitches_count: newPitchesCount })
    .eq("id", id);

  revalidatePath("/");
  return { ok: !error, persisted: !error, error: error?.message };
}

export async function createEnquiryAction(enq: Enquiry) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: true, persisted: false };

  const { error } = await supabase.from("enquiries").insert({
    id: enq.id,
    property_id: enq.propertyId,
    property_title: enq.propertyTitle,
    buyer_name: enq.buyerName,
    buyer_phone: enq.buyerPhone,
    seller_name: enq.sellerName,
    channel: enq.channel,
    commission_agreed: enq.commissionAgreed,
    status: enq.status,
    date: enq.date,
  });

  revalidatePath("/");
  return { ok: !error, persisted: !error, error: error?.message };
}

export async function createCommissionDealAction(deal: CommissionDeal) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: true, persisted: false };

  const { error } = await supabase.from("commission_deals").insert({
    id: deal.id,
    property_id: deal.propertyId,
    property_title: deal.propertyTitle,
    buyer_name: deal.buyerName,
    seller_name: deal.sellerName,
    deal_amount_inr: deal.dealAmountINR,
    commission_rate: deal.commissionRate,
    commission_inr: deal.commissionINR,
    agreement_signed: deal.agreementSigned,
    bypass_protection_active: deal.bypassProtectionActive,
    payment_status: deal.paymentStatus,
    date: deal.date,
  });

  revalidatePath("/");
  return { ok: !error, persisted: !error, error: error?.message };
}

export async function createReportAction(report: PropertyReport) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: true, persisted: false };

  const { error } = await supabase.from("property_reports").insert({
    id: report.id,
    property_id: report.propertyId,
    reason: report.reason,
    reported_by: report.reportedBy,
    status: report.status,
  });

  revalidatePath("/");
  return { ok: !error, persisted: !error, error: error?.message };
}

function hashPassword(password: string): string {
  return createHash("sha256").update(password).digest("hex");
}

export async function signUpUserAction(payload: {
  email: string;
  password: string;
  fullName?: string;
  phone?: string;
  role?: "buyer" | "seller" | "admin";
}) {
  const supabase = await createServerSupabaseClient();
  const role = payload.role || "buyer";
  if (!supabase) return { ok: true, email: payload.email, role };

  const email = payload.email.trim().toLowerCase();
  const passwordHash = hashPassword(payload.password);

  const { data: existing } = await supabase
    .from("app_users")
    .select("id, password_hash, role")
    .eq("email", email)
    .maybeSingle();

  if (existing) {
    if (existing.password_hash === passwordHash) {
      return {
        ok: true,
        email,
        role: (existing.role as "buyer" | "seller" | "admin") || role,
      };
    }
    return { ok: false, error: "Email already registered with a different password" };
  }

  const { error } = await supabase.from("app_users").insert({
    email,
    password_hash: passwordHash,
    full_name: payload.fullName || null,
    phone: payload.phone || null,
    role,
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true, email, role };
}

export async function signInUserAction(payload: {
  email: string;
  password: string;
}) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: true, email: payload.email, role: "buyer" as const };

  const email = payload.email.trim().toLowerCase();
  const passwordHash = hashPassword(payload.password);

  const { data, error } = await supabase
    .from("app_users")
    .select("id, email, password_hash, role")
    .eq("email", email)
    .maybeSingle();

  if (error) return { ok: false, error: error.message };
  if (!data || data.password_hash !== passwordHash) {
    return { ok: false, error: "Invalid email or password" };
  }

  return {
    ok: true,
    email: data.email,
    role: (data.role as "buyer" | "seller" | "admin") || "buyer",
  };
}

export async function getUserProfileAction(email: string) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { fullName: "", phone: "" };

  const { data } = await supabase
    .from("app_users")
    .select("full_name, phone")
    .eq("email", email.trim().toLowerCase())
    .maybeSingle();

  return {
    fullName: data?.full_name || "",
    phone: data?.phone || "",
  };
}

export async function updateUserProfileAction(payload: {
  email: string;
  newEmail?: string;
  fullName: string;
  phone: string;
  newPassword?: string;
}) {
  const supabase = await createServerSupabaseClient();
  const targetEmail = (payload.newEmail || payload.email).trim().toLowerCase();
  if (!supabase) return { ok: true, email: targetEmail };

  const updates: Record<string, string> = {
    full_name: payload.fullName.trim(),
    phone: payload.phone.trim(),
    email: targetEmail,
  };

  if (payload.newPassword && payload.newPassword.trim().length >= 6) {
    updates.password_hash = hashPassword(payload.newPassword.trim());
  }

  const { error } = await supabase
    .from("app_users")
    .update(updates)
    .eq("email", payload.email.trim().toLowerCase());

  if (error) return { ok: false, error: error.message };
  return { ok: true, email: targetEmail };
}
