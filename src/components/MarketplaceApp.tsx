"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  Building2,
  MapPin,
  Search,
  PlusCircle,
  FileText,
  LayoutDashboard,
  ShieldCheck,
  MessageCircle,
  Heart,
  ArrowLeftRight,
  CheckCircle2,
  X,
  SlidersHorizontal,
  Eye,
  EyeOff,
  AlertTriangle,
  Sparkles,
  Landmark,
  Home,
  Trees,
  Factory,
  Store,
  IndianRupee,
  ChevronRight,
  ChevronLeft,
  Users,
  Lock,
  Map,
  Bell,
  Bookmark,
  Trash2,
  BadgeCheck,
  Send,
  Menu,
  Phone,
  LogIn,
  LogOut,
  Upload,
  Database,
} from "lucide-react";
import {
  LOCATION_HIERARCHY,
  PROPERTY_CATEGORIES,
  AREA_UNITS,
  ADMIN_CONTACT_PHONE,
  formatINR,
  type Property,
  type PropertyCategoryId,
  type TransactionType,
  type BuyerRequirement,
  type Enquiry,
  type CommissionDeal,
  type PropertyReport,
} from "@/lib/constants";
import {
  createPropertyAction,
  updatePropertyAction,
  deletePropertyAction,
  updatePropertyStatusAction,
  togglePropertyVerifyAction,
  createRequirementAction,
  pitchRequirementAction,
  createEnquiryAction,
  createCommissionDealAction,
  createReportAction,
  signUpUserAction,
  getUserProfileAction,
  updateUserProfileAction,
} from "@/lib/actions";
import { createClient } from "@/lib/supabase/client";
import { AuthModal } from "./AuthModal";

const CATEGORY_ICONS: Record<PropertyCategoryId, React.ElementType> = {
  agricultural: Trees,
  land_plot: Building2,
  residential: Home,
  commercial: Store,
  industrial: Factory,
  special: Landmark,
};

interface MarketplaceAppProps {
  initialData: {
    isSupabaseConnected: boolean;
    properties: Property[];
    requirements: BuyerRequirement[];
    enquiries: Enquiry[];
    commissionDeals: CommissionDeal[];
    reports: PropertyReport[];
  };
}

export function MarketplaceApp({ initialData }: MarketplaceAppProps) {
  const [activeTab, setActiveTab] = useState<
    "home" | "browse" | "post" | "requirements" | "dashboard"
  >("home");
  const [dashboardRole, setDashboardRole] = useState<
    "buyer" | "seller" | "admin"
  >("buyer");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [properties, setProperties] = useState<Property[]>(
    initialData.properties
  );
  const [requirements, setRequirements] = useState<BuyerRequirement[]>(
    initialData.requirements
  );
  const [commissionDeals, setCommissionDeals] = useState<CommissionDeal[]>(
    initialData.commissionDeals
  );
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [compareList, setCompareList] = useState<string[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>(initialData.enquiries);
  const [reports, setReports] = useState<PropertyReport[]>(
    initialData.reports
  );

  // Supabase Auth state
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<"buyer" | "seller" | "admin" | null>(
    null
  );
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    let activeEmail: string | null = null;
    try {
      const saved = localStorage.getItem("sj_user");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.email) {
          activeEmail = parsed.email;
          setUserEmail(parsed.email);
        }
        if (parsed.role) {
          setUserRole(parsed.role);
          setDashboardRole(parsed.role);
        }
      }
      const wKey = activeEmail ? `sj_wishlist_${activeEmail}` : "sj_wishlist_guest";
      const cKey = activeEmail ? `sj_compare_${activeEmail}` : "sj_compare_guest";
      const savedWishlist = localStorage.getItem(wKey);
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
      const savedCompare = localStorage.getItem(cKey);
      if (savedCompare) setCompareList(JSON.parse(savedCompare));
    } catch {
      // ignore storage errors
    }
    const supabase = createClient();
    if (!supabase) return;
    supabase.auth.getUser().then(({ data }) => {
      if (data.user?.email) setUserEmail(data.user.email);
    });
  }, []);

  const handleSignOut = async () => {
    try {
      localStorage.removeItem("sj_user");
    } catch {
      // ignore
    }
    const supabase = createClient();
    if (supabase) await supabase.auth.signOut();
    setUserEmail(null);
    setUserRole(null);
    setActiveTab("home");
    showToast("Signed out successfully", "info");
  };

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "warning" | "info";
  } | null>(null);

  const showToast = (
    message: string,
    type: "success" | "warning" | "info" = "success"
  ) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4200);
  };

  const [filters, setFilters] = useState({
    state: "Rajasthan",
    district: "All",
    tehsil: "All",
    locality: "",
    category: "All",
    subcategory: "All",
    transactionType: "All",
    minBudget: "",
    maxBudget: "",
    minArea: "",
    maxArea: "",
    areaUnit: "All",
    postedBy: "All",
    verifiedOnly: false,
    sortBy: "latest",
  });

  const [selectedProperty, setSelectedProperty] = useState<Property | null>(
    null
  );
  const [enquiryModalProp, setEnquiryModalProp] = useState<Property | null>(
    null
  );
  const [compareDrawerOpen, setCompareDrawerOpen] = useState(false);
  const [reportModalProp, setReportModalProp] = useState<Property | null>(null);

  const filteredProperties = useMemo(() => {
    return properties
      .filter((p) => {
        if (p.status === "Rejected") return false;
        if (filters.state !== "All" && p.state !== filters.state) return false;
        if (filters.district !== "All" && p.district !== filters.district)
          return false;
        if (filters.tehsil !== "All" && p.tehsil !== filters.tehsil)
          return false;
        if (
          filters.locality.trim() !== "" &&
          !`${p.locality} ${p.title} ${p.tehsil} ${p.district}`
            .toLowerCase()
            .includes(filters.locality.toLowerCase())
        )
          return false;
        if (filters.category !== "All" && p.category !== filters.category)
          return false;
        if (
          filters.subcategory !== "All" &&
          p.subcategory !== filters.subcategory
        )
          return false;
        if (
          filters.transactionType !== "All" &&
          p.transactionType !== filters.transactionType
        )
          return false;
        if (filters.minBudget && p.priceINR < Number(filters.minBudget))
          return false;
        if (filters.maxBudget && p.priceINR > Number(filters.maxBudget))
          return false;
        if (filters.areaUnit !== "All" && p.areaUnit !== filters.areaUnit)
          return false;
        if (filters.minArea && p.areaValue < Number(filters.minArea))
          return false;
        if (filters.maxArea && p.areaValue > Number(filters.maxArea))
          return false;
        if (filters.postedBy !== "All" && p.postedBy !== filters.postedBy)
          return false;
        if (filters.verifiedOnly && !p.verified) return false;
        return true;
      })
      .sort((a, b) => {
        if (filters.sortBy === "price_low") return a.priceINR - b.priceINR;
        if (filters.sortBy === "price_high") return b.priceINR - a.priceINR;
        return b.id.localeCompare(a.id);
      });
  }, [properties, filters]);

  const toggleWishlist = (id: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(id);
      const next = exists ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        const wKey = userEmail ? `sj_wishlist_${userEmail}` : "sj_wishlist_guest";
        localStorage.setItem(wKey, JSON.stringify(next));
      } catch {}
      showToast(
        exists ? "Removed from Saved Properties" : "Saved to Buyer Wishlist",
        exists ? "info" : "success"
      );
      return next;
    });
  };

  const toggleCompare = (id: string) => {
    setCompareList((prev) => {
      let next = prev;
      if (prev.includes(id)) {
        next = prev.filter((item) => item !== id);
      } else if (prev.length >= 3) {
        showToast(
          "You can compare up to 3 properties side-by-side.",
          "warning"
        );
        return prev;
      } else {
        showToast("Added to Property Comparison", "success");
        next = [...prev, id];
      }
      try {
        const cKey = userEmail ? `sj_compare_${userEmail}` : "sj_compare_guest";
        localStorage.setItem(cKey, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const resetFilters = () => {
    setFilters({
      state: "Rajasthan",
      district: "All",
      tehsil: "All",
      locality: "",
      category: "All",
      subcategory: "All",
      transactionType: "All",
      minBudget: "",
      maxBudget: "",
      minArea: "",
      maxArea: "",
      areaUnit: "All",
      postedBy: "All",
      verifiedOnly: false,
      sortBy: "latest",
    });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans flex flex-col overflow-x-hidden">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md animate-bounce">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-2xl border text-sm font-medium ${
              toast.type === "warning"
                ? "bg-amber-50 border-amber-300 text-amber-900"
                : toast.type === "info"
                  ? "bg-slate-800 border-slate-700 text-white"
                  : "bg-[#0F5132] border-emerald-500 text-white"
            }`}
          >
            <CheckCircle2 className="w-5 h-5 shrink-0 text-[#FBBF24]" />
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      {/* Top Policy & Supabase Status Strip */}
      <div className="bg-[#093621] text-emerald-100 text-xs py-2 px-4 border-b border-emerald-800/60">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" /> 100% Free Property Listing
            </span>
            <span className="hidden sm:inline text-emerald-200/90">
              Active Hubs: <strong>Nagaur • Jodhpur • Jaipur</strong>
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-amber-300 font-medium hidden md:inline">
              Transparent 1% Commission Policy
            </span>
          </div>
        </div>
      </div>

      {/* Main Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            onClick={() => setActiveTab("home")}
            className="flex items-center gap-2.5 text-left group focus:outline-none cursor-pointer shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0F5132] to-emerald-700 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform shrink-0">
              <Building2 className="w-6 h-6 text-[#FBBF24]" />
            </div>
            <div className="whitespace-nowrap">
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base sm:text-lg tracking-tight text-[#0F5132]">
                  SJ PROPERTIES
                </span>
                <span className="hidden sm:inline text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">
                  GROUP
                </span>
              </div>
              <p className="hidden sm:block text-[11px] text-slate-500 font-medium -mt-0.5">
                Rajasthan Real Estate Marketplace
              </p>
            </div>
          </button>

          <nav className="hidden lg:flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            {(
              [
                { id: "home", label: "Marketplace Home", icon: Home },
                { id: "browse", label: "Browse Properties", icon: Search },
                {
                  id: "requirements",
                  label: "Buyer Requirements",
                  icon: FileText,
                },
                {
                  id: "dashboard",
                  label: "Dashboards",
                  icon: LayoutDashboard,
                },
              ] as const
            )
              .filter((item) => item.id !== "dashboard" || Boolean(userEmail))
              .map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#0F5132] text-white shadow-sm"
                      : "text-slate-600 hover:text-[#0F5132] hover:bg-white/70"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            {compareList.length > 0 && (
              <button
                onClick={() => setCompareDrawerOpen(true)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-bold hover:bg-amber-100 transition cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-[#D97706]" />
                <span>Compare ({compareList.length})</span>
              </button>
            )}

            {userEmail ? (
              <button
                onClick={handleSignOut}
                title={`Signed in as ${userEmail}`}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-600" />
                <span className="max-w-[100px] truncate">{userEmail}</span>
              </button>
            ) : (
              <button
                onClick={() => setAuthModalOpen(true)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold hover:bg-slate-100 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5 text-[#0F5132]" />
                <span>Sign In</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab("post")}
              className="flex items-center gap-1.5 px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-gradient-to-r from-[#D97706] to-amber-600 hover:from-amber-600 hover:to-amber-700 text-white text-xs sm:text-sm font-bold shadow-md hover:shadow-lg transition-all cursor-pointer whitespace-nowrap"
            >
              <PlusCircle className="w-4 h-4" />
              <span className="sm:hidden">Post</span>
              <span className="hidden sm:inline">Post Property</span>
              <span className="hidden sm:inline bg-white/20 text-[10px] uppercase px-1.5 py-0.5 rounded font-extrabold">
                FREE
              </span>
            </button>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-1.5 shadow-lg">
            {(
              [
                { id: "home", label: "Marketplace Home", icon: Home },
                { id: "browse", label: "Browse All Properties", icon: Search },
                { id: "post", label: "Post Property (Free)", icon: PlusCircle },
                {
                  id: "requirements",
                  label: "Post / View Buyer Requirements",
                  icon: FileText,
                },
                {
                  id: "dashboard",
                  label: "Dashboards (Buyer / Seller / Admin)",
                  icon: LayoutDashboard,
                },
              ] as const
            )
              .filter((item) => item.id !== "dashboard" || Boolean(userEmail))
              .map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold ${
                    activeTab === item.id
                      ? "bg-[#0F5132] text-white"
                      : "text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
            {userEmail ? (
              <button
                onClick={() => {
                  handleSignOut();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="w-4 h-4" />
                <span className="truncate">Sign Out ({userEmail})</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setAuthModalOpen(true);
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold text-[#0F5132] hover:bg-emerald-50"
              >
                <LogIn className="w-4 h-4" />
                <span>Sign In</span>
              </button>
            )}
          </div>
        )}
      </header>

      <main className="flex-1">
        {activeTab === "home" && (
          <MarketplaceHome
            properties={properties}
            filters={filters}
            setFilters={setFilters}
            onSearchSubmit={() => setActiveTab("browse")}
            onSelectCategory={(catId) => {
              setFilters((prev) => ({
                ...prev,
                category: catId,
                subcategory: "All",
              }));
              setActiveTab("browse");
            }}
            onSelectDistrict={(dist) => {
              setFilters((prev) => ({
                ...prev,
                district: dist,
                tehsil: "All",
              }));
              setActiveTab("browse");
            }}
            onOpenProperty={(prop: Property) => setSelectedProperty(prop)}
            onEnquireProperty={(prop: Property) => setEnquiryModalProp(prop)}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            compareList={compareList}
            onToggleCompare={toggleCompare}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === "browse" && (
          <BrowseMarketplace
            properties={filteredProperties}
            filters={filters}
            setFilters={setFilters}
            resetFilters={resetFilters}
            onOpenProperty={(prop: Property) => setSelectedProperty(prop)}
            onEnquireProperty={(prop: Property) => setEnquiryModalProp(prop)}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            compareList={compareList}
            onToggleCompare={toggleCompare}
          />
        )}

        {activeTab === "post" && (
          <PostPropertyWizard
            userEmail={userEmail}
            onAutoLogin={(email) => {
              setUserEmail(email);
              setUserRole("seller");
              setDashboardRole("seller");
              try {
                localStorage.setItem(
                  "sj_user",
                  JSON.stringify({ email, role: "seller" })
                );
                if (compareList.length > 0) {
                  localStorage.setItem(
                    `sj_compare_${email}`,
                    JSON.stringify(compareList)
                  );
                }
                if (wishlist.length > 0) {
                  localStorage.setItem(
                    `sj_wishlist_${email}`,
                    JSON.stringify(wishlist)
                  );
                }
              } catch {}
            }}
            onPublish={async (newProp) => {
              setProperties((prev) => [newProp, ...prev]);
              const res = await createPropertyAction(newProp);
              if (!res.ok && res.error) {
                showToast(`DB Error: ${res.error}`, "warning");
              } else {
                showToast(
                  res.persisted
                    ? "Property Published & Saved to Supabase!"
                    : "Property Published (Demo Mode)!",
                  "success"
                );
              }
              setActiveTab("browse");
            }}
          />
        )}

        {activeTab === "requirements" && (
          <BuyerRequirementsBoard
            requirements={requirements}
            isLoggedIn={Boolean(userEmail)}
            onRequireAuth={() => setAuthModalOpen(true)}
            onAddRequirement={async (newReq) => {
              setRequirements((prev) => [newReq, ...prev]);
              await createRequirementAction(newReq);
              showToast(
                "Requirement Posted! Verified Sellers in Rajasthan notified.",
                "success"
              );
            }}
            onPitchProperty={async (req) => {
              const newCount = req.pitchesCount + 1;
              setRequirements((prev) =>
                prev.map((r) =>
                  r.id === req.id ? { ...r, pitchesCount: newCount } : r
                )
              );
              await pitchRequirementAction(req.id, newCount);
              showToast(
                `Pitch request routed via SJ Platform for ${req.buyerName} (${req.district}).`,
                "success"
              );
            }}
          />
        )}

        {activeTab === "dashboard" && (
          <UnifiedDashboards
            role={userRole || dashboardRole}
            setRole={setDashboardRole}
            lockedRole={userRole}
            userEmail={userEmail}
            onEmailUpdated={(newEmail: string) => {
              setUserEmail(newEmail);
              try {
                const saved = localStorage.getItem("sj_user");
                const parsed = saved ? JSON.parse(saved) : {};
                localStorage.setItem(
                  "sj_user",
                  JSON.stringify({ ...parsed, email: newEmail })
                );
              } catch {}
            }}
            properties={properties}
            setProperties={setProperties}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
            enquiries={enquiries}
            requirements={requirements}
            commissionDeals={commissionDeals}
            setCommissionDeals={setCommissionDeals}
            reports={reports}
            onOpenProperty={(prop: Property) => setSelectedProperty(prop)}
            onNavigate={setActiveTab}
            showToast={showToast}
          />
        )}
      </main>

      {authModalOpen && (
        <AuthModal
          onClose={() => setAuthModalOpen(false)}
          onSuccess={(email, role) => {
            setUserEmail(email);
            setUserRole(role);
            setDashboardRole(role);
            try {
              localStorage.setItem("sj_user", JSON.stringify({ email, role }));
              if (compareList.length > 0) {
                localStorage.setItem(
                  `sj_compare_${email}`,
                  JSON.stringify(compareList)
                );
              }
              if (wishlist.length > 0) {
                localStorage.setItem(
                  `sj_wishlist_${email}`,
                  JSON.stringify(wishlist)
                );
              }
            } catch {}
            showToast(`Signed in as ${email} (${role.toUpperCase()})`, "success");
          }}
        />
      )}

      {selectedProperty && (
        <PropertyDetailModal
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
          onEnquire={() => {
            const p = selectedProperty;
            setSelectedProperty(null);
            setEnquiryModalProp(p);
          }}
          onReport={() => {
            const p = selectedProperty;
            setSelectedProperty(null);
            setReportModalProp(p);
          }}
          isWishlisted={wishlist.includes(selectedProperty.id)}
          onToggleWishlist={() => toggleWishlist(selectedProperty.id)}
        />
      )}

      {enquiryModalProp && (
        <EnquiryGatewayModal
          property={enquiryModalProp}
          onClose={() => setEnquiryModalProp(null)}
          onSubmitEnquiry={async (leadData) => {
            setEnquiries((prev) => [leadData, ...prev]);
            await createEnquiryAction(leadData);
            setEnquiryModalProp(null);
            showToast(
              "Enquiry Verified & Routed via SJ Platform! Seller contact & WhatsApp unlocked.",
              "success"
            );
          }}
        />
      )}

      {reportModalProp && (
        <ReportListingModal
          property={reportModalProp}
          onClose={() => setReportModalProp(null)}
          onSubmitReport={async (reason) => {
            const newReport: PropertyReport = {
              id: `REP-${Math.floor(100 + Math.random() * 900)}`,
              propertyId: reportModalProp.id,
              reason,
              reportedBy: userEmail || "Verified User",
              status: "Under Review",
            };
            setReports((prev) => [newReport, ...prev]);
            await createReportAction(newReport);
            setReportModalProp(null);
            showToast("Report submitted to SJ Admin Compliance Team.", "info");
          }}
        />
      )}

      {compareDrawerOpen && (
        <ComparisonModal
          properties={properties.filter((p) => compareList.includes(p.id))}
          onRemove={(id) => toggleCompare(id)}
          onClose={() => setCompareDrawerOpen(false)}
          onEnquire={(prop) => {
            setCompareDrawerOpen(false);
            setEnquiryModalProp(prop);
          }}
        />
      )}

      <footer className="bg-[#093621] text-emerald-100 border-t border-emerald-900 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Building2 className="w-6 h-6 text-[#FBBF24]" />
              <span className="font-extrabold text-lg text-white">
                SJ PROPERTIES GROUP
              </span>
            </div>
            <p className="text-xs text-emerald-200/80 leading-relaxed">
              Rajasthan’s dedicated Real Estate Buying, Selling, Renting &
              Leasing Marketplace. Powered by Next.js App Router & Supabase.
            </p>
            <div className="inline-flex items-center gap-2 bg-emerald-900/80 border border-emerald-700 px-3 py-1.5 rounded-lg text-xs text-amber-300 font-semibold">
              <ShieldCheck className="w-4 h-4" /> 1% Commission Protection Policy
            </div>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm mb-3">Primary Hubs</h4>
            <ul className="space-y-2 text-xs text-emerald-200/90">
              <li>• Nagaur (Merta, Makrana, Didwana, Kuchaman)</li>
              <li>• Jodhpur (Sardarpura, Pal Road, Osian, Bilara)</li>
              <li>• Jaipur (Vaishali Nagar, Sanganer, Sitapura, Amer)</li>
              <li>• Expanding Soon: Ajmer, Bikaner, Udaipur & Pan-India</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm mb-3">
              6 Property Categories
            </h4>
            <ul className="space-y-2 text-xs text-emerald-200/90">
              <li>• Agricultural Land (Bigha / Acre / Hectare)</li>
              <li>• Residential & Commercial Plots (Gaj / Sq.ft.)</li>
              <li>• Villas, Duplex Houses, Flats & Kothis</li>
              <li>• Shops, Showrooms, Warehouses & Marriage Gardens</li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-bold text-sm mb-3">
              Transparent Business Model
            </h4>
            <p className="text-xs text-emerald-200/80 leading-relaxed mb-3">
              Listing your property on SJ Properties Group is{" "}
              <strong>100% Free</strong>. All buyer enquiries route through our
              verified gateway with a flat <strong>1% commission</strong> upon
              successful deal closure.
            </p>
            <button
              onClick={() => setActiveTab("post")}
              className="w-full py-2.5 px-4 rounded-xl bg-[#D97706] hover:bg-amber-600 text-white text-xs font-bold transition cursor-pointer"
            >
              List Your Property Free Now →
            </button>
          </div>
        </div>
        <div className="border-t border-emerald-900/80 py-4 text-center text-xs text-emerald-300/70">
          © 2026 SJ Properties Group. All Rights Reserved. Prices displayed in
          Indian Rupees (₹).
        </div>
      </footer>
    </div>
  );
}

// ============================================================================
// SUB-VIEWS
// ============================================================================

function MarketplaceHome({
  properties,
  filters,
  setFilters,
  onSearchSubmit,
  onSelectCategory,
  onSelectDistrict,
  onOpenProperty,
  onEnquireProperty,
  wishlist,
  onToggleWishlist,
  compareList,
  onToggleCompare,
  onNavigate,
}: {
  properties: Property[];
  filters: any;
  setFilters: React.Dispatch<React.SetStateAction<any>>;
  onSearchSubmit: () => void;
  onSelectCategory: (catId: PropertyCategoryId) => void;
  onSelectDistrict: (dist: string) => void;
  onOpenProperty: (p: Property) => void;
  onEnquireProperty: (p: Property) => void;
  wishlist: string[];
  onToggleWishlist: (id: string) => void;
  compareList: string[];
  onToggleCompare: (id: string) => void;
  onNavigate: (tab: any) => void;
}) {
  const availableTehsils =
    filters.district !== "All" &&
    LOCATION_HIERARCHY.Rajasthan[filters.district]
      ? LOCATION_HIERARCHY.Rajasthan[filters.district].tehsils
      : [];

  return (
    <div>
      <section className="relative bg-gradient-to-br from-[#093621] via-[#0F5132] to-emerald-900 text-white py-14 sm:py-20 px-4 sm:px-6 overflow-hidden">
        <div className="max-w-6xl mx-auto relative z-10 text-center space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-amber-300 text-xs font-bold tracking-wide">
            <Sparkles className="w-3.5 h-3.5" />
            <span>
              NAGAUR • JODHPUR • JAIPUR — COMPLETE REAL ESTATE MARKETPLACE
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight max-w-4xl mx-auto">
            Buy, Sell, Rent & Lease Verified Properties Across{" "}
            <span className="text-[#FBBF24]">Rajasthan</span>
          </h1>

          <p className="text-emerald-100/90 text-sm sm:text-lg max-w-2xl mx-auto">
            From fertile <strong>Agricultural Land in Bigha</strong> to{" "}
            <strong>
              JDA Plots, Luxury Villas, Showrooms, Warehouses & Marriage Gardens
            </strong>
            —list for free with transparent 1% deal protection.
          </p>

          <div className="bg-white text-slate-800 rounded-2xl p-4 sm:p-5 shadow-2xl max-w-5xl mx-auto mt-8 text-left border border-emerald-100">
            <div className="flex flex-wrap items-center gap-2 mb-4 pb-3 border-b border-slate-100">
              {["All", "For Sale", "For Rent", "For Lease"].map((tType) => (
                <button
                  key={tType}
                  onClick={() =>
                    setFilters((prev: any) => ({
                      ...prev,
                      transactionType: tType,
                    }))
                  }
                  className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                    filters.transactionType === tType
                      ? "bg-[#0F5132] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tType === "All" ? "All Transactions" : tType}
                </button>
              ))}
              <span className="ml-auto text-xs text-slate-500 hidden sm:inline">
                Units: <strong>Bigha • Acre • Hectare • Gaj • Sq.ft.</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  District (जिला)
                </label>
                <select
                  value={filters.district}
                  onChange={(e) =>
                    setFilters((prev: any) => ({
                      ...prev,
                      district: e.target.value,
                      tehsil: "All",
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                >
                  <option value="All">All Districts</option>
                  <option value="Nagaur">Nagaur (नागौर)</option>
                  <option value="Jodhpur">Jodhpur (जोधपुर)</option>
                  <option value="Jaipur">Jaipur (जयपुर)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Tehsil (तहसील)
                </label>
                <select
                  value={filters.tehsil}
                  onChange={(e) =>
                    setFilters((prev: any) => ({
                      ...prev,
                      tehsil: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                >
                  <option value="All">All Tehsils</option>
                  {availableTehsils.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Property Category
                </label>
                <select
                  value={filters.category}
                  onChange={(e) =>
                    setFilters((prev: any) => ({
                      ...prev,
                      category: e.target.value,
                      subcategory: "All",
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                >
                  <option value="All">All 6 Categories</option>
                  {Object.values(PROPERTY_CATEGORIES).map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                  Max Budget (₹ INR)
                </label>
                <select
                  value={filters.maxBudget}
                  onChange={(e) =>
                    setFilters((prev: any) => ({
                      ...prev,
                      maxBudget: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold focus:ring-2 focus:ring-[#0F5132] focus:outline-none"
                >
                  <option value="">Any Budget</option>
                  <option value="2500000">Up to ₹ 25 Lakh</option>
                  <option value="5000000">Up to ₹ 50 Lakh</option>
                  <option value="10000000">Up to ₹ 1 Crore</option>
                  <option value="25000000">Up to ₹ 2.5 Crore</option>
                  <option value="50000000">Up to ₹ 5 Crore</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={onSearchSubmit}
                  className="w-full py-2.5 px-5 rounded-xl bg-[#0F5132] hover:bg-emerald-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
                >
                  <Search className="w-4 h-4 text-[#FBBF24]" />
                  <span>Search Properties</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-7 relative z-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              name: "Nagaur",
              hindi: "नागौर हब",
              desc: "Merta, Makrana, Didwana, Kuchaman • Fertile Agri Land & Highway Projects",
              count: properties.filter((p) => p.district === "Nagaur").length,
            },
            {
              name: "Jodhpur",
              hindi: "जोधपुर हब",
              desc: "Sardarpura, Pal Road, Osian, Bilara • JDA Plots, Showrooms & Industrial",
              count: properties.filter((p) => p.district === "Jodhpur").length,
            },
            {
              name: "Jaipur",
              hindi: "जयपुर हब",
              desc: "Vaishali Nagar, Sanganer, Sitapura • Luxury Villas, Flats & Warehouses",
              count: properties.filter((p) => p.district === "Jaipur").length,
            },
          ].map((hub) => (
            <button
              key={hub.name}
              onClick={() => onSelectDistrict(hub.name)}
              className="bg-white rounded-2xl p-4 shadow-md border border-slate-200/80 hover:border-[#0F5132] hover:shadow-lg transition text-left flex items-center justify-between group cursor-pointer"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#D97706]" />
                  <h3 className="font-extrabold text-slate-900 group-hover:text-[#0F5132]">
                    {hub.name}
                  </h3>
                  <span className="text-xs text-slate-400 font-medium">
                    ({hub.hindi})
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{hub.desc}</p>
              </div>
              <div className="shrink-0 text-right">
                <span className="inline-block bg-emerald-50 text-[#0F5132] font-extrabold text-xs px-2.5 py-1 rounded-lg border border-emerald-200">
                  {hub.count} Listings
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#D97706]">
              Explore By Category
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              6 Specialized Property Marketplaces
            </h2>
          </div>
          <button
            onClick={() => onNavigate("browse")}
            className="text-sm font-bold text-[#0F5132] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>View All Listings</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.values(PROPERTY_CATEGORIES).map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            const count = properties.filter(
              (p) => p.category === cat.id
            ).length;
            return (
              <div
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className="cursor-pointer bg-white rounded-2xl p-5 border border-slate-200 hover:border-[#0F5132] shadow-sm hover:shadow-md transition group"
              >
                <div className="flex items-start justify-between">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 text-[#0F5132] flex items-center justify-center group-hover:bg-[#0F5132] group-hover:text-white transition">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                    {count} Active • Unit: {cat.defaultUnit}
                  </span>
                </div>
                <h3 className="font-extrabold text-lg text-slate-900 mt-4 group-hover:text-[#0F5132]">
                  {cat.label}{" "}
                  <span className="text-xs font-normal text-slate-500">
                    ({cat.hindi})
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">
                  {cat.subcategories.slice(0, 4).join(" • ")} + more
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[#0F5132]">
              Verified & Direct Listings
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Featured Properties in Nagaur, Jodhpur & Jaipur
            </h2>
          </div>
          <button
            onClick={() => onNavigate("browse")}
            className="px-4 py-2 rounded-xl bg-[#0F5132] text-white text-xs font-bold hover:bg-emerald-800 transition cursor-pointer"
          >
            Open Advanced Search Filters →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {properties.slice(0, 6).map((prop) => (
            <PropertyCard
              key={prop.id}
              property={prop}
              onOpen={() => onOpenProperty(prop)}
              onEnquire={() => onEnquireProperty(prop)}
              isWishlisted={wishlist.includes(prop.id)}
              onToggleWishlist={() => onToggleWishlist(prop.id)}
              isCompared={compareList.includes(prop.id)}
              onToggleCompare={() => onToggleCompare(prop.id)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function PropertyCard({
  property,
  onOpen,
  onEnquire,
  isWishlisted,
  onToggleWishlist,
  isCompared,
  onToggleCompare,
}: {
  property: Property;
  onOpen: () => void;
  onEnquire: () => void;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
  isCompared: boolean;
  onToggleCompare: () => void;
}) {
  const catMeta = PROPERTY_CATEGORIES[property.category];
  const CatIcon = CATEGORY_ICONS[property.category] || Building2;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col justify-between group">
      <div>
        <div
          onClick={onOpen}
          className={`relative h-44 bg-gradient-to-br ${property.gradient} p-4 flex flex-col justify-between cursor-pointer overflow-hidden`}
        >
          {property.images && property.images.length > 0 && (
            <img
              src={property.images[0]}
              alt={property.title}
              className="absolute inset-0 w-full h-full object-cover"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/30 pointer-events-none" />
          <div className="flex items-center justify-between gap-2 z-10">
            <span className="px-2.5 py-1 rounded-lg bg-black/50 backdrop-blur-md text-white text-[11px] font-bold uppercase tracking-wide">
              {property.transactionType}
            </span>

            {property.verified && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-extrabold shadow">
                <BadgeCheck className="w-3.5 h-3.5" /> SJ Verified
              </span>
            )}
          </div>

          <div className="z-10 flex items-end justify-between text-white">
            <div>
              <span className="text-[11px] uppercase tracking-wider text-white/80 font-semibold block">
                {catMeta?.label} • {property.subcategory}
              </span>
              <span className="text-2xl font-extrabold tracking-tight drop-shadow">
                {formatINR(property.priceINR)}
                {property.transactionType !== "For Sale" && (
                  <span className="text-xs font-normal text-white/90">
                    {" "}
                    / month
                  </span>
                )}
              </span>
            </div>
            <div className="bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-bold">
              {property.areaValue} {property.areaUnit}
            </div>
          </div>

          <CatIcon className="w-28 h-28 text-white/10 absolute -right-4 -bottom-4 pointer-events-none group-hover:scale-110 transition-transform" />
        </div>

        <div className="p-4 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="inline-flex items-center gap-1 font-semibold text-[#0F5132]">
              <MapPin className="w-3.5 h-3.5 text-[#D97706]" />
              {property.locality}, {property.tehsil}, {property.district}
            </span>
            <span className="bg-slate-100 px-2 py-0.5 rounded font-semibold text-slate-600">
              {property.postedBy}
            </span>
          </div>

          <h3
            onClick={onOpen}
            className="font-extrabold text-slate-900 text-base leading-snug line-clamp-2 cursor-pointer hover:text-[#0F5132]"
          >
            {property.title}
          </h3>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {Object.entries(property.specificDetails)
              .slice(0, 2)
              .map(([k, v]) => (
                <span
                  key={k}
                  className="text-[11px] bg-slate-50 border border-slate-200 text-slate-600 px-2 py-1 rounded-md font-medium truncate max-w-full"
                >
                  {v}
                </span>
              ))}
          </div>
        </div>
      </div>

      <div className="px-4 py-3 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={onToggleWishlist}
            title="Save to Wishlist"
            className={`p-2 rounded-lg border transition cursor-pointer ${
              isWishlisted
                ? "bg-rose-50 border-rose-200 text-rose-600"
                : "bg-white border-slate-200 text-slate-500 hover:text-rose-600"
            }`}
          >
            <Heart
              className={`w-4 h-4 ${isWishlisted ? "fill-current" : ""}`}
            />
          </button>

          <button
            onClick={onToggleCompare}
            title="Compare Property"
            className={`p-2 rounded-lg border transition cursor-pointer ${
              isCompared
                ? "bg-amber-50 border-amber-300 text-amber-700"
                : "bg-white border-slate-200 text-slate-500 hover:text-amber-700"
            }`}
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={onOpen}
            className="px-2.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition cursor-pointer"
          >
            Details
          </button>
          <a
            href={`tel:${ADMIN_CONTACT_PHONE}`}
            className="px-2.5 py-2 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-[#0F5132] text-xs font-bold flex items-center gap-1 transition"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>Contact</span>
          </a>
          <button
            onClick={onEnquire}
            className="px-3 py-2 rounded-lg bg-[#0F5132] hover:bg-emerald-800 text-white text-xs font-bold flex items-center gap-1 shadow-sm transition cursor-pointer"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#FBBF24]" />
            <span>Enquire</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function BrowseMarketplace({
  properties,
  filters,
  setFilters,
  resetFilters,
  onOpenProperty,
  onEnquireProperty,
  wishlist,
  onToggleWishlist,
  compareList,
  onToggleCompare,
}: any) {
  const availableTehsils =
    filters.district !== "All" &&
    LOCATION_HIERARCHY[filters.state]?.[filters.district]
      ? LOCATION_HIERARCHY[filters.state][filters.district].tehsils
      : [];

  const availableSubcategories =
    filters.category !== "All" &&
    PROPERTY_CATEGORIES[filters.category as PropertyCategoryId]
      ? PROPERTY_CATEGORIES[filters.category as PropertyCategoryId].subcategories
      : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Browse Verified Properties ({properties.length})
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Filter by State, District, Tehsil, Village/Area, Category, Budget
            (₹) & Area Units
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={filters.sortBy}
            onChange={(e) =>
              setFilters((prev: any) => ({ ...prev, sortBy: e.target.value }))
            }
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700"
          >
            <option value="latest">Sort: Latest Listings</option>
            <option value="price_low">Price: Low to High (₹)</option>
            <option value="price_high">Price: High to Low (₹)</option>
          </select>

          <button
            onClick={resetFilters}
            className="px-3 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <aside className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 p-4 space-y-4 h-fit shadow-sm">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100 font-extrabold text-sm text-[#0F5132]">
            <SlidersHorizontal className="w-4 h-4" />
            <span>Advanced Search Filters</span>
          </div>

          <label className="flex items-center justify-between p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 cursor-pointer">
            <span className="text-xs font-bold text-[#0F5132] flex items-center gap-1.5">
              <BadgeCheck className="w-4 h-4 text-[#D97706]" /> SJ Verified Only
            </span>
            <input
              type="checkbox"
              checked={filters.verifiedOnly}
              onChange={(e) =>
                setFilters((prev: any) => ({
                  ...prev,
                  verifiedOnly: e.target.checked,
                }))
              }
              className="w-4 h-4 accent-[#0F5132]"
            />
          </label>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              District (जिला)
            </label>
            <select
              value={filters.district}
              onChange={(e) =>
                setFilters((prev: any) => ({
                  ...prev,
                  district: e.target.value,
                  tehsil: "All",
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-semibold"
            >
              <option value="All">All Districts</option>
              {filters.state !== "All" &&
                Object.keys(LOCATION_HIERARCHY[filters.state] || {}).map(
                  (d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  )
                )}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              Tehsil (तहसील)
            </label>
            <select
              value={filters.tehsil}
              onChange={(e) =>
                setFilters((prev: any) => ({ ...prev, tehsil: e.target.value }))
              }
              className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-semibold"
            >
              <option value="All">All Tehsils</option>
              {availableTehsils.map((t: string) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              Village / Colony / Keyword
            </label>
            <input
              type="text"
              placeholder="e.g., Merta Road, Pal Road..."
              value={filters.locality}
              onChange={(e) =>
                setFilters((prev: any) => ({
                  ...prev,
                  locality: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              Main Property Category
            </label>
            <select
              value={filters.category}
              onChange={(e) =>
                setFilters((prev: any) => ({
                  ...prev,
                  category: e.target.value,
                  subcategory: "All",
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-semibold"
            >
              <option value="All">All 6 Categories</option>
              {Object.values(PROPERTY_CATEGORIES).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          {availableSubcategories.length > 0 && (
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                Subcategory
              </label>
              <select
                value={filters.subcategory}
                onChange={(e) =>
                  setFilters((prev: any) => ({
                    ...prev,
                    subcategory: e.target.value,
                  }))
                }
                className="w-full rounded-lg border border-slate-300 px-2.5 py-2 text-xs font-semibold"
              >
                <option value="All">All Subcategories</option>
                {availableSubcategories.map((sub: string) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
              Area Unit
            </label>
            <select
              value={filters.areaUnit}
              onChange={(e) =>
                setFilters((prev: any) => ({
                  ...prev,
                  areaUnit: e.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold"
            >
              <option value="All">Any Area Unit</option>
              {AREA_UNITS.map((u) => (
                <option key={u} value={u}>
                  {u}
                </option>
              ))}
            </select>
          </div>
        </aside>

        <div className="lg:col-span-3">
          {properties.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center space-y-3">
              <Search className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="font-extrabold text-lg text-slate-800">
                No Matching Properties Found
              </h3>
              <button
                onClick={resetFilters}
                className="px-4 py-2 rounded-xl bg-[#0F5132] text-white text-xs font-bold cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {properties.map((prop: Property) => (
                <PropertyCard
                  key={prop.id}
                  property={prop}
                  onOpen={() => onOpenProperty(prop)}
                  onEnquire={() => onEnquireProperty(prop)}
                  isWishlisted={wishlist.includes(prop.id)}
                  onToggleWishlist={() => onToggleWishlist(prop.id)}
                  isCompared={compareList.includes(prop.id)}
                  onToggleCompare={() => onToggleCompare(prop.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PostPropertyWizard({
  onPublish,
  onAutoLogin,
  userEmail,
}: {
  onPublish: (p: Property) => Promise<void>;
  onAutoLogin?: (email: string) => void;
  userEmail?: string | null;
}) {
  const [step, setStep] = useState(1);
  const [uploading, setUploading] = useState(false);
  const [uploadedUrls, setUploadedUrls] = useState<string[]>([]);
  const [formData, setFormData] = useState({
    transactionType: "For Sale" as TransactionType,
    category: "agricultural" as PropertyCategoryId,
    subcategory: "Irrigated Land (सिंचित भूमि)",
    postedBy: "Owner",
    sellerName: "",
    sellerPhone: "",
    sellerEmail: "",
    sellerPassword: "",
    state: "Rajasthan",
    district: "Nagaur",
    tehsil: "Merta",
    locality: "",
    title: "",
    priceINR: "",
    areaValue: "",
    areaUnit: "Bigha",
    description: "",
    khasraNumber: "",
    irrigationFacility: "Yes (Borewell / Tube Well)",
    waterSource: "Tube Well / Borewell",
    roadConnectivity: "National / State Highway Frontage",
    landType: "Irrigated Fertile Land",
    jamabandiStatus: "Clear Single Khata Jamabandi Available",
    commissionAgreed: false,
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (data.url) {
          setUploadedUrls((prev) => [...prev, data.url]);
        }
      }
    } finally {
      setUploading(false);
    }
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.commissionAgreed) return;

    const newProperty: Property = {
      id: `SJP-RJ-${Math.floor(1010 + Math.random() * 8900)}`,
      title:
        formData.title.trim() ||
        `${formData.areaValue} ${formData.areaUnit} ${formData.subcategory} in ${formData.tehsil}, ${formData.district}`,
      category: formData.category,
      subcategory: formData.subcategory,
      transactionType: formData.transactionType,
      priceINR: Number(formData.priceINR) || 2500000,
      areaValue: Number(formData.areaValue) || 10,
      areaUnit: formData.areaUnit,
      state: formData.state,
      district: formData.district,
      tehsil: formData.tehsil,
      locality: formData.locality || formData.tehsil,
      postedBy: formData.postedBy,
      sellerName: formData.sellerName || "Verified Rajasthan Owner",
      sellerPhone: formData.sellerPhone || "+91 98290-XXXXX",
      sellerEmail: userEmail || formData.sellerEmail || undefined,
      verified: true,
      status: "Active",
      views: 1,
      createdAt: new Date().toISOString().slice(0, 10),
      lat: 26.9124,
      lng: 75.7873,
      gradient: "from-[#0F5132] via-emerald-700 to-amber-700",
      description:
        formData.description ||
        `Direct ${formData.transactionType} listing in ${formData.locality || formData.tehsil}, ${formData.district}.`,
      images: uploadedUrls,
      specificDetails: {
        khasraNumber: formData.khasraNumber || "Verified on Request",
        irrigationFacility: formData.irrigationFacility,
        waterSource: formData.waterSource,
        roadConnectivity: formData.roadConnectivity,
        landType: formData.landType,
        jamabandiStatus: formData.jamabandiStatus,
      },
    };

    if (formData.sellerEmail && formData.sellerPassword) {
      const authRes = await signUpUserAction({
        email: formData.sellerEmail,
        password: formData.sellerPassword,
        fullName: formData.sellerName,
        phone: formData.sellerPhone,
      });
      if (authRes.ok && authRes.email && onAutoLogin) {
        onAutoLogin(authRes.email);
      }
    }

    await onPublish(newProperty);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        <div className="bg-[#0F5132] text-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                100% Free Property Listing • Supabase Storage Enabled
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">
                Post Your Property on SJ Marketplace
              </h1>
            </div>
            <div className="bg-white/10 px-3 py-1.5 rounded-xl text-xs font-bold">
              Step {step} of 4
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2 mt-6">
            {[
              "1. Category & Type",
              "2. Location & Price (₹)",
              "3. Category Specs",
              "4. 1% Policy & Publish",
            ].map((label, idx) => (
              <div
                key={label}
                className={`text-center py-2 px-2 rounded-lg text-[11px] font-bold transition ${
                  step === idx + 1
                    ? "bg-[#D97706] text-white"
                    : step > idx + 1
                      ? "bg-emerald-700 text-emerald-100"
                      : "bg-emerald-950/50 text-emerald-300/60"
                }`}
              >
                {label}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleFinalSubmit} className="p-6 sm:p-8 space-y-6">
          {step === 1 && (
            <div className="space-y-5">
              <div className="grid grid-cols-3 gap-3">
                {(["For Sale", "For Rent", "For Lease"] as const).map(
                  (tType) => (
                    <button
                      type="button"
                      key={tType}
                      onClick={() =>
                        setFormData((p) => ({ ...p, transactionType: tType }))
                      }
                      className={`py-3 rounded-xl font-bold text-sm border-2 transition cursor-pointer ${
                        formData.transactionType === tType
                          ? "border-[#0F5132] bg-emerald-50 text-[#0F5132]"
                          : "border-slate-200 text-slate-600"
                      }`}
                    >
                      {tType}
                    </button>
                  )
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {Object.values(PROPERTY_CATEGORIES).map((cat) => {
                  const Icon = CATEGORY_ICONS[cat.id];
                  const active = formData.category === cat.id;
                  return (
                    <button
                      type="button"
                      key={cat.id}
                      onClick={() =>
                        setFormData((p) => ({
                          ...p,
                          category: cat.id,
                          subcategory: cat.subcategories[0],
                          areaUnit: cat.defaultUnit,
                        }))
                      }
                      className={`p-4 rounded-2xl border-2 text-left transition flex items-start gap-3 cursor-pointer ${
                        active
                          ? "border-[#0F5132] bg-emerald-50/70"
                          : "border-slate-200"
                      }`}
                    >
                      <Icon
                        className={`w-6 h-6 shrink-0 ${active ? "text-[#0F5132]" : "text-slate-400"}`}
                      />
                      <div>
                        <div className="font-extrabold text-sm text-slate-900">
                          {cat.label}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {cat.hindi}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Select Subcategory
                  </label>
                  <select
                    value={formData.subcategory}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        subcategory: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold"
                  >
                    {PROPERTY_CATEGORIES[formData.category].subcategories.map(
                      (sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    You Are Posting As
                  </label>
                  <select
                    value={formData.postedBy}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, postedBy: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold"
                  >
                    <option value="Owner">Property Owner / Farmer</option>
                    <option value="Dealer">Authorized Property Dealer</option>
                    <option value="Builder">Builder / Developer</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-6 py-3 rounded-xl bg-[#0F5132] text-white font-bold text-sm flex items-center gap-2 cursor-pointer"
                >
                  <span>Next: Location & Pricing (₹)</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    State
                  </label>
                  <select
                    value={formData.state}
                    onChange={(e) => {
                      const st = e.target.value;
                      const firstDist = Object.keys(LOCATION_HIERARCHY[st])[0];
                      setFormData((p) => ({
                        ...p,
                        state: st,
                        district: firstDist,
                        tehsil: LOCATION_HIERARCHY[st][firstDist].tehsils[0],
                      }));
                    }}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold"
                  >
                    {Object.keys(LOCATION_HIERARCHY).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    District
                  </label>
                  <select
                    value={formData.district}
                    onChange={(e) =>
                      setFormData((p) => ({
                        ...p,
                        district: e.target.value,
                        tehsil:
                          LOCATION_HIERARCHY[p.state][e.target.value]
                            .tehsils[0],
                      }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold"
                  >
                    {Object.keys(
                      LOCATION_HIERARCHY[formData.state] || {}
                    ).map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Tehsil
                  </label>
                  <select
                    value={formData.tehsil}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, tehsil: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold"
                  >
                    {(
                      LOCATION_HIERARCHY[formData.state]?.[formData.district]
                        ?.tehsils || []
                    ).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Village / Colony / Landmark Area *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Merta Road, Pal Road, Vaishali Nagar"
                    value={formData.locality}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, locality: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Property Headline Title
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., 20 Bigha Irrigated Farm Land on Highway"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, title: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Area Value *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g., 25"
                    value={formData.areaValue}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, areaValue: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Area Unit
                  </label>
                  <select
                    value={formData.areaUnit}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, areaUnit: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold"
                  >
                    {AREA_UNITS.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Expected Price (₹ INR) *
                  </label>
                  <input
                    type="number"
                    required
                    placeholder="e.g., 5000000"
                    value={formData.priceINR}
                    onChange={(e) =>
                      setFormData((p) => ({ ...p, priceINR: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-bold text-[#0F5132]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Upload Property Photo (Supabase Storage)
                </label>
                <label className="flex items-center justify-center gap-2 border-2 border-dashed border-slate-300 rounded-xl p-4 cursor-pointer hover:border-[#0F5132]">
                  <Upload className="w-4 h-4 text-[#0F5132]" />
                  <span className="text-xs font-semibold text-slate-600">
                    {uploading
                      ? "Uploading to Supabase Storage..."
                      : `Click to upload photo (${uploadedUrls.length} uploaded)`}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 py-3 rounded-xl bg-[#0F5132] text-white font-bold text-sm flex items-center gap-2 cursor-pointer"
                >
                  <span>Next: {PROPERTY_CATEGORIES[formData.category].label} Specs</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-semibold">
                Showing specialized fields for:{" "}
                <strong>
                  {PROPERTY_CATEGORIES[formData.category].label} ({formData.subcategory})
                </strong>
              </div>

              {formData.category === "agricultural" ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Khasra Number (खसरा नंबर)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., 142/3, 145/1"
                      value={formData.khasraNumber}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          khasraNumber: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Irrigation Facility (सिंचाई सुविधा)
                    </label>
                    <select
                      value={formData.irrigationFacility}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          irrigationFacility: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                    >
                      <option>Yes (Borewell / Tube Well)</option>
                      <option>Yes (Canal / Nehar)</option>
                      <option>Yes (Open Well)</option>
                      <option>Rainfed / Barani (असिंचित)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Borewell / Water Source Details
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Tube Well / Borewell"
                      value={formData.waterSource}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          waterSource: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Road Connectivity (सड़क संपर्क)
                    </label>
                    <select
                      value={formData.roadConnectivity}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          roadConnectivity: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                    >
                      <option>National / State Highway Frontage</option>
                      <option>Damar / Tar Road</option>
                      <option>Gravel / Kankar Road</option>
                      <option>Kachha Rasta (Revenue Track)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Soil / Land Type
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Irrigated Fertile Land"
                      value={formData.landType}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, landType: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Jamabandi / Ownership Documents
                    </label>
                    <select
                      value={formData.jamabandiStatus}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          jamabandiStatus: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                    >
                      <option>Clear Single Khata Jamabandi Available</option>
                      <option>Joint Khata (All Co-sharers Agreed)</option>
                      <option>Converted / 90A Approved Land</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Property Headline Title
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., 25 Bigha Fertile Land on Highway"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData((p) => ({ ...p, title: e.target.value }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Road Connectivity / Frontage
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., 60 ft Damar Road"
                      value={formData.roadConnectivity}
                      onChange={(e) =>
                        setFormData((p) => ({
                          ...p,
                          roadConnectivity: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Additional Property Description
                </label>
                <textarea
                  rows={3}
                  placeholder="Describe key landmarks, investment potential, water/power details..."
                  value={formData.description}
                  onChange={(e) =>
                    setFormData((p) => ({ ...p, description: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="px-6 py-3 rounded-xl bg-[#0F5132] text-white font-bold text-sm flex items-center gap-2 cursor-pointer"
                >
                  <span>Next: Contact & 1% Agreement</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              {userEmail ? (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-[#0F5132]">
                  Logged in as: <span className="underline">{userEmail}</span>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g., Harish Choudhary"
                        value={formData.sellerName}
                        onChange={(e) =>
                          setFormData((p) => ({ ...p, sellerName: e.target.value }))
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Mobile Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="+91 98290-XXXXX"
                        value={formData.sellerPhone}
                        onChange={(e) =>
                          setFormData((p) => ({
                            ...p,
                            sellerPhone: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Email Address (For Auto-Login) *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="you@example.com"
                        value={formData.sellerEmail}
                        onChange={(e) =>
                          setFormData((p) => ({
                            ...p,
                            sellerEmail: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        Password (For Auto-Login) *
                      </label>
                      <input
                        type="password"
                        required
                        minLength={6}
                        placeholder="Min 6 characters"
                        value={formData.sellerPassword}
                        onChange={(e) =>
                          setFormData((p) => ({
                            ...p,
                            sellerPassword: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                      />
                    </div>
                  </div>
                </>
              )}

              <label className="flex items-start gap-2.5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={formData.commissionAgreed}
                  onChange={(e) =>
                    setFormData((p) => ({
                      ...p,
                      commissionAgreed: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 mt-0.5 accent-[#0F5132]"
                />
                <span className="text-xs font-bold text-slate-900">
                  I accept the SJ Properties Group 1% Commission Agreement &
                  Anti-Bypass Policy.
                </span>
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-sm flex items-center gap-1 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" /> Back
                </button>
                <button
                  type="submit"
                  disabled={!formData.commissionAgreed}
                  className="px-7 py-3 rounded-xl bg-gradient-to-r from-[#D97706] to-amber-600 disabled:opacity-50 text-white font-extrabold text-sm shadow-lg flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Publish Property Free Now</span>
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

function BuyerRequirementsBoard({
  requirements,
  isLoggedIn,
  onRequireAuth,
  onAddRequirement,
  onPitchProperty,
}: {
  requirements: BuyerRequirement[];
  isLoggedIn: boolean;
  onRequireAuth: () => void;
  onAddRequirement: (r: BuyerRequirement) => Promise<void>;
  onPitchProperty: (r: BuyerRequirement) => Promise<void>;
}) {
  const [showForm, setShowForm] = useState(false);
  const [reqForm, setReqForm] = useState({
    buyerName: "",
    district: "Nagaur",
    tehsil: "Merta",
    category: "agricultural" as PropertyCategoryId,
    subcategory: "Irrigated Land (सिंचित भूमि)",
    transactionType: "For Sale" as TransactionType,
    areaNeeded: "20 Bigha",
    budgetINR: "5000000",
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAddRequirement({
      id: `REQ-${Math.floor(600 + Math.random() * 399)}`,
      buyerName: reqForm.buyerName || "Verified Rajasthan Buyer",
      district: reqForm.district,
      tehsil: reqForm.tehsil,
      category: reqForm.category,
      subcategory: reqForm.subcategory,
      transactionType: reqForm.transactionType,
      areaNeeded: reqForm.areaNeeded,
      budgetINR: Number(reqForm.budgetINR) || 5000000,
      notes: reqForm.notes || "Looking for verified clear-title property.",
      postedDate: new Date().toISOString().slice(0, 10),
      status: "Open",
      pitchesCount: 0,
    });
    setShowForm(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#D97706]">
            Reverse Marketplace • Buyer Demand Board
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Post Your Property Requirement
          </h1>
        </div>

        <button
          onClick={() => {
            if (!isLoggedIn) {
              onRequireAuth();
              return;
            }
            setShowForm(!showForm);
          }}
          className="px-5 py-3 rounded-xl bg-[#0F5132] hover:bg-emerald-800 text-white font-bold text-sm flex items-center gap-2 shadow-md cursor-pointer"
        >
          <PlusCircle className="w-4 h-4 text-[#FBBF24]" />
          <span>{showForm ? "Close Form" : "Post New Requirement"}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl border-2 border-[#0F5132]/30 p-6 shadow-lg space-y-4"
        >
          <h3 className="font-extrabold text-lg text-[#0F5132]">
            Submit Your Buying / Leasing Requirement
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Your Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g., Rajendra Singh"
                value={reqForm.buyerName}
                onChange={(e) =>
                  setReqForm((p) => ({ ...p, buyerName: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                District
              </label>
              <select
                value={reqForm.district}
                onChange={(e) =>
                  setReqForm((p) => ({
                    ...p,
                    district: e.target.value,
                    tehsil:
                      LOCATION_HIERARCHY.Rajasthan[e.target.value].tehsils[0],
                  }))
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
              >
                <option value="Nagaur">Nagaur</option>
                <option value="Jodhpur">Jodhpur</option>
                <option value="Jaipur">Jaipur</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Tehsil
              </label>
              <select
                value={reqForm.tehsil}
                onChange={(e) =>
                  setReqForm((p) => ({ ...p, tehsil: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
              >
                {(
                  LOCATION_HIERARCHY.Rajasthan[reqForm.district]?.tehsils || []
                ).map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Property Category
              </label>
              <select
                value={reqForm.category}
                onChange={(e) =>
                  setReqForm((p) => ({
                    ...p,
                    category: e.target.value as PropertyCategoryId,
                    subcategory:
                      PROPERTY_CATEGORIES[
                        e.target.value as PropertyCategoryId
                      ].subcategories[0],
                  }))
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold"
              >
                {Object.values(PROPERTY_CATEGORIES).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Required Area (with Unit)
              </label>
              <input
                type="text"
                required
                placeholder="e.g., 20 Bigha or 300 Gaj"
                value={reqForm.areaNeeded}
                onChange={(e) =>
                  setReqForm((p) => ({ ...p, areaNeeded: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Target Budget in ₹ (INR)
              </label>
              <input
                type="number"
                required
                placeholder="e.g., 5000000"
                value={reqForm.budgetINR}
                onChange={(e) =>
                  setReqForm((p) => ({ ...p, budgetINR: e.target.value }))
                }
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-bold text-[#0F5132]"
              />
              <span className="text-[11px] font-bold text-[#D97706]">
                {formatINR(reqForm.budgetINR)}
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Specific Requirement Notes
            </label>
            <input
              type="text"
              placeholder="e.g., Highway touch, sweet water borewell, or JDA approved colony..."
              value={reqForm.notes}
              onChange={(e) =>
                setReqForm((p) => ({ ...p, notes: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#D97706] text-white font-bold text-sm cursor-pointer"
            >
              Publish Requirement Live
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {requirements.map((req) => (
          <div
            key={req.id}
            className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold bg-emerald-50 text-[#0F5132] px-2.5 py-1 rounded-lg border border-emerald-200">
                  {req.id} • {req.status}
                </span>
                <span className="text-xs text-slate-400">{req.postedDate}</span>
              </div>
              <h3 className="font-extrabold text-lg text-slate-900">
                {PROPERTY_CATEGORIES[req.category]?.label} ({req.areaNeeded})
              </h3>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500 font-semibold">
                  Buyer Budget:
                </span>
                <span className="text-base font-extrabold text-[#0F5132]">
                  {formatINR(req.budgetINR)}
                </span>
              </div>
              <p className="text-xs text-slate-600">“{req.notes}”</p>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-500">
                Buyer: <strong>{req.buyerName}</strong> ({req.pitchesCount}{" "}
                Pitches)
              </span>
              <button
                onClick={() => onPitchProperty(req)}
                className="px-3.5 py-2 rounded-xl bg-[#0F5132] hover:bg-emerald-800 text-white text-xs font-bold transition cursor-pointer"
              >
                Pitch Property →
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function UnifiedDashboards({
  role,
  setRole,
  lockedRole,
  userEmail,
  onEmailUpdated,
  properties,
  setProperties,
  wishlist,
  onToggleWishlist,
  enquiries,
  requirements,
  commissionDeals,
  setCommissionDeals,
  reports,
  onOpenProperty,
  onNavigate,
  showToast,
}: any) {
  const [newDealAmount, setNewDealAmount] = useState("");
  const [newDealTitle, setNewDealTitle] = useState("");
  const [editingProp, setEditingProp] = useState<Property | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editArea, setEditArea] = useState("");
  const [editLocality, setEditLocality] = useState("");
  const [editDesc, setEditDesc] = useState("");

  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [profileName, setProfileName] = useState("");
  const [profilePhone, setProfilePhone] = useState("");
  const [profileEmail, setProfileEmail] = useState(userEmail || "");
  const [profilePassword, setProfilePassword] = useState("");
  const [showProfilePassword, setShowProfilePassword] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (!userEmail) return;
    setProfileEmail(userEmail);
    getUserProfileAction(userEmail).then((p) => {
      setProfileName(p.fullName);
      setProfilePhone(p.phone);
    });
  }, [userEmail]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userEmail) return;
    setSavingProfile(true);
    const res = await updateUserProfileAction({
      email: userEmail,
      newEmail: profileEmail,
      fullName: profileName,
      phone: profilePhone,
      newPassword: profilePassword || undefined,
    });
    setSavingProfile(false);
    if (res.ok) {
      if (res.email && res.email !== userEmail && onEmailUpdated) {
        onEmailUpdated(res.email);
      }
      setProfilePassword("");
      setProfileModalOpen(false);
      showToast("Profile & password updated!", "success");
    } else {
      showToast(`Failed to update profile: ${res.error}`, "warning");
    }
  };

  const myProperties = userEmail
    ? properties.filter(
        (p: Property) =>
          p.sellerEmail?.toLowerCase() === userEmail.toLowerCase()
      )
    : properties;

  const openEditModal = (p: Property) => {
    setEditingProp(p);
    setEditTitle(p.title);
    setEditPrice(String(p.priceINR));
    setEditArea(String(p.areaValue));
    setEditLocality(p.locality);
    setEditDesc(p.description);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProp) return;
    const updates = {
      title: editTitle,
      priceINR: Number(editPrice) || editingProp.priceINR,
      areaValue: Number(editArea) || editingProp.areaValue,
      locality: editLocality,
      description: editDesc,
    };
    setProperties((prev: Property[]) =>
      prev.map((p) => (p.id === editingProp.id ? { ...p, ...updates } : p))
    );
    await updatePropertyAction(editingProp.id, updates);
    setEditingProp(null);
    showToast(`Property ${editingProp.id} updated!`, "success");
  };

  const updatePropertyStatus = async (id: string, newStatus: string) => {
    setProperties((prev: Property[]) =>
      prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p))
    );
    await updatePropertyStatusAction(id, newStatus);
    showToast(`Property ${id} updated to "${newStatus}"`, "success");
  };

  const toggleVerifyProperty = async (id: string, currentVerified: boolean) => {
    setProperties((prev: Property[]) =>
      prev.map((p) => (p.id === id ? { ...p, verified: !currentVerified } : p))
    );
    await togglePropertyVerifyAction(id, !currentVerified);
    showToast(`Verification badge updated for ${id}`, "success");
  };

  const handleRecordCommissionDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    const amount = Number(newDealAmount);
    if (!amount || !newDealTitle.trim()) return;
    const comm = Math.round(amount * 0.01);
    const newDeal: CommissionDeal = {
      id: `DEAL-${Math.floor(910 + Math.random() * 89)}`,
      propertyId: "SJP-RJ-CUSTOM",
      propertyTitle: newDealTitle,
      buyerName: "Verified SJ Buyer",
      sellerName: "Verified SJ Seller",
      dealAmountINR: amount,
      commissionRate: 1.0,
      commissionINR: comm,
      agreementSigned: true,
      bypassProtectionActive: true,
      paymentStatus: "Pending Collection",
      date: new Date().toISOString().slice(0, 10),
    };
    setCommissionDeals((prev: CommissionDeal[]) => [newDeal, ...prev]);
    await createCommissionDealAction(newDeal);
    setNewDealAmount("");
    setNewDealTitle("");
    showToast(`1% Commission Deal Recorded: ${formatINR(comm)}`, "success");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900">
            SJ Properties Command Center
          </h1>
          <p className="text-xs text-slate-500">
            Buyer, Seller, and Admin workspaces synced with Supabase
          </p>
        </div>

        {!lockedRole ? (
          <div className="flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-xl">
            {(
              [
                { id: "buyer", label: "Buyer Dashboard" },
                { id: "seller", label: "Seller Dashboard" },
                { id: "admin", label: "Admin Control Panel" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setRole(tab.id)}
                className={`px-4 py-2 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                  role === tab.id
                    ? "bg-[#0F5132] text-white shadow"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => setProfileModalOpen(true)}
              className="px-4 py-2 rounded-xl bg-amber-50 border border-amber-300 text-amber-900 text-xs font-extrabold hover:bg-amber-100 cursor-pointer"
            >
              Profile Update
            </button>
            <span className="px-4 py-2 rounded-xl bg-[#0F5132] text-white text-xs font-extrabold uppercase">
              {lockedRole} Dashboard
            </span>
          </div>
        )}
      </div>

      {profileModalOpen && userEmail && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-[#0F5132]">
                Update Profile & Password
              </h3>
              <button
                onClick={() => setProfileModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter your name"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  required
                  placeholder="+91 98290-XXXXX"
                  value={profilePhone}
                  onChange={(e) => setProfilePhone(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={profileEmail}
                  onChange={(e) => setProfileEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  New Password (leave blank to keep current)
                </label>
                <div className="relative">
                  <input
                    type={showProfilePassword ? "text" : "password"}
                    minLength={6}
                    placeholder="Min 6 characters"
                    value={profilePassword}
                    onChange={(e) => setProfilePassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 pr-10 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowProfilePassword((v) => !v)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showProfilePassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setProfileModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="px-5 py-2 rounded-xl bg-[#0F5132] hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {savingProfile ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {role === "buyer" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Saved Properties"
              value={wishlist.length}
              icon={Heart}
            />
            <StatCard
              label="My Active Enquiries"
              value={enquiries.length}
              icon={MessageCircle}
            />
            <StatCard label="Saved Searches" value={2} icon={Bookmark} />
            <StatCard
              label="Property Alerts"
              value="Nagaur & Jaipur"
              icon={Bell}
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <h3 className="font-extrabold text-base text-slate-900">
              Saved / Favourite Properties
            </h3>
            {properties
              .filter((p: Property) => wishlist.includes(p.id))
              .map((p: Property) => (
                <div
                  key={p.id}
                  className="p-3 rounded-xl border border-slate-200 flex items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-bold text-sm text-slate-900">
                      {p.title}
                    </div>
                    <div className="text-xs text-slate-500">
                      {p.district} • {formatINR(p.priceINR)}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => onOpenProperty(p)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-50 text-[#0F5132] text-xs font-bold cursor-pointer"
                    >
                      View
                    </button>
                    <button
                      onClick={() => onToggleWishlist(p.id)}
                      className="p-1.5 text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-slate-900">
                My Posted Properties (Edit / Delete)
              </h3>
              <button
                onClick={() => onNavigate("post")}
                className="px-4 py-2 rounded-xl bg-[#D97706] text-white text-xs font-bold cursor-pointer"
              >
                + Post New Property Free
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase">
                    <th className="py-2">Property</th>
                    <th className="py-2">Price</th>
                    <th className="py-2">Status</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myProperties.map((p: Property) => (
                    <tr key={p.id}>
                      <td className="py-3 font-bold">{p.title}</td>
                      <td className="py-3 font-bold text-[#0F5132]">
                        {formatINR(p.priceINR)}
                      </td>
                      <td className="py-3">{p.status}</td>
                      <td className="py-3 text-right space-x-1.5">
                        <button
                          onClick={() => openEditModal(p)}
                          className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 font-bold cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={async () => {
                            setProperties((prev: Property[]) =>
                              prev.filter((item) => item.id !== p.id)
                            );
                            await deletePropertyAction(p.id);
                            showToast(`Property ${p.id} deleted`, "info");
                          }}
                          className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-bold cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {role === "seller" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="My Listed Properties"
              value={myProperties.length}
              icon={Building2}
            />
            <StatCard
              label="Total Views"
              value={myProperties.reduce(
                (acc: number, p: Property) => acc + p.views,
                0
              )}
              icon={Eye}
            />
            <StatCard
              label="Verified Leads"
              value={
                enquiries.filter((e: Enquiry) =>
                  myProperties.some((p: Property) => p.id === e.propertyId)
                ).length
              }
              icon={Users}
            />
            <StatCard
              label="KYC Status"
              value="Verified Seller"
              icon={BadgeCheck}
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-slate-900">
                Manage Listings
              </h3>
              <button
                onClick={() => onNavigate("post")}
                className="px-4 py-2 rounded-xl bg-[#D97706] text-white text-xs font-bold cursor-pointer"
              >
                + Post New Property Free
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase">
                    <th className="py-2">Property</th>
                    <th className="py-2">Price</th>
                    <th className="py-2">Status</th>
                    <th className="py-2 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myProperties.map((p: Property) => (
                    <tr key={p.id}>
                      <td className="py-3 font-bold">{p.title}</td>
                      <td className="py-3 font-bold text-[#0F5132]">
                        {formatINR(p.priceINR)}
                      </td>
                      <td className="py-3">{p.status}</td>
                      <td className="py-3 text-right space-x-1.5">
                        <button
                          onClick={() => openEditModal(p)}
                          className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 font-bold cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() =>
                            updatePropertyStatus(p.id, "Sold / Rented")
                          }
                          className="px-2.5 py-1 rounded-lg bg-slate-800 text-white font-bold cursor-pointer"
                        >
                          Mark Sold/Rented
                        </button>
                        <button
                          onClick={async () => {
                            setProperties((prev: Property[]) =>
                              prev.filter((item) => item.id !== p.id)
                            );
                            await deletePropertyAction(p.id);
                            showToast(`Property ${p.id} deleted`, "info");
                          }}
                          className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-bold cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {role === "admin" && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Active Listings"
              value={properties.length}
              icon={Building2}
            />
            <StatCard
              label="Buyer Requirements"
              value={requirements.length}
              icon={FileText}
            />
            <StatCard
              label="1% Commission"
              value={formatINR(
                commissionDeals.reduce(
                  (a: number, d: CommissionDeal) => a + d.commissionINR,
                  0
                )
              )}
              icon={IndianRupee}
            />
            <StatCard
              label="Reports"
              value={reports.length}
              icon={AlertTriangle}
            />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <h3 className="font-extrabold text-base text-[#0F5132]">
              1% Commission & Deal Protection Ledger
            </h3>
            <form
              onSubmit={handleRecordCommissionDeal}
              className="grid grid-cols-1 sm:grid-cols-4 gap-3"
            >
              <input
                type="text"
                required
                placeholder="Property / Deal Title"
                value={newDealTitle}
                onChange={(e) => setNewDealTitle(e.target.value)}
                className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <input
                type="number"
                required
                placeholder="Deal Value ₹"
                value={newDealAmount}
                onChange={(e) => setNewDealAmount(e.target.value)}
                className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold"
              />
              <button
                type="submit"
                className="rounded-lg bg-[#0F5132] text-white font-bold text-xs py-2 px-4 cursor-pointer"
              >
                + Record 1% Deal
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#D97706]" />
                <span>All Enquiries & Lead Notifications ({enquiries.length})</span>
              </h3>
              <span className="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-extrabold">
                {enquiries.length} Active Leads
              </span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 uppercase">
                    <th className="py-2">ID</th>
                    <th className="py-2">Buyer</th>
                    <th className="py-2">Property</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {enquiries.map((enq: Enquiry) => (
                    <tr key={enq.id}>
                      <td className="py-2.5 font-bold text-[#0F5132]">
                        <button
                          onClick={() => {
                            const matched = properties.find(
                              (p: Property) => p.id === enq.propertyId
                            );
                            if (matched) {
                              onOpenProperty(matched);
                            } else {
                              showToast(
                                "Property not found or was deleted",
                                "warning"
                              );
                            }
                          }}
                          className="hover:underline cursor-pointer"
                        >
                          {enq.id}
                        </button>
                      </td>
                      <td className="py-2.5">
                        <div className="font-bold">{enq.buyerName}</div>
                        <div className="text-slate-500">{enq.buyerPhone}</div>
                      </td>
                      <td className="py-2.5 font-semibold">{enq.propertyTitle}</td>
                      <td className="py-2.5">
                        <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                          {enq.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-slate-500">{enq.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-base text-slate-900">
                Admin Full Property Control (Create / Edit / Verify / Delete)
              </h3>
              <button
                onClick={() => onNavigate("post")}
                className="px-4 py-2 rounded-xl bg-[#D97706] text-white text-xs font-bold cursor-pointer"
              >
                + Post New Property Free
              </button>
            </div>
            {properties.map((p: Property) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 border-b border-slate-100 text-xs"
              >
                <div>
                  <span className="font-bold text-slate-900">{p.title}</span>
                  <span className="ml-2 text-slate-500">
                    ({formatINR(p.priceINR)})
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => openEditModal(p)}
                    className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 font-bold cursor-pointer"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => toggleVerifyProperty(p.id, p.verified)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-300 text-[#0F5132] font-bold cursor-pointer"
                  >
                    {p.verified ? "Revoke Badge" : "Approve & Verify"}
                  </button>
                  <button
                    onClick={async () => {
                      setProperties((prev: Property[]) =>
                        prev.filter((item) => item.id !== p.id)
                      );
                      await deletePropertyAction(p.id);
                      showToast(`Property ${p.id} deleted`, "info");
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 font-bold cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {editingProp && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-lg text-[#0F5132]">
                Edit Property ({editingProp.id})
              </h3>
              <button
                onClick={() => setEditingProp(null)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Price (₹ INR)
                  </label>
                  <input
                    type="number"
                    required
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Area ({editingProp.areaUnit})
                  </label>
                  <input
                    type="number"
                    required
                    value={editArea}
                    onChange={(e) => setEditArea(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Locality
                </label>
                <input
                  type="text"
                  required
                  value={editLocality}
                  onChange={(e) => setEditLocality(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProp(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#0F5132] text-white text-xs font-bold cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: React.ElementType;
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex items-center justify-between">
      <div>
        <div className="text-xs font-semibold text-slate-500">{label}</div>
        <div className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1">
          {value}
        </div>
      </div>
      <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#0F5132] flex items-center justify-center">
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
}

function PropertyDetailModal({
  property,
  onClose,
  onEnquire,
  onReport,
  isWishlisted,
  onToggleWishlist,
}: {
  property: Property;
  onClose: () => void;
  onEnquire: () => void;
  onReport: () => void;
  isWishlisted: boolean;
  onToggleWishlist: () => void;
}) {
  const [zoomImg, setZoomImg] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState(1);
  const [activeImgIdx, setActiveImgIdx] = useState(0);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl border border-slate-200 my-8">
        <div
          className={`bg-gradient-to-r ${property.gradient} p-6 text-white flex items-start justify-between`}
        >
          <div className="space-y-1.5">
            <span className="bg-amber-400 text-slate-950 px-2.5 py-0.5 rounded text-xs font-extrabold">
              {property.id} • SJ Verified
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold leading-snug">
              {property.title}
            </h2>
            <p className="text-xs text-emerald-100 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-amber-300" />
              {property.locality}, Tehsil {property.tehsil}, District{" "}
              {property.district}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-black/30 hover:bg-black/50 text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div>
              <span className="text-[11px] uppercase font-bold text-slate-500">
                Price (INR)
              </span>
              <div className="text-2xl font-extrabold text-[#0F5132]">
                {formatINR(property.priceINR)}
              </div>
            </div>
            <div>
              <span className="text-[11px] uppercase font-bold text-slate-500">
                Total Area
              </span>
              <div className="text-xl font-extrabold text-slate-900">
                {property.areaValue} {property.areaUnit}
              </div>
            </div>
            <div>
              <span className="text-[11px] uppercase font-bold text-slate-500">
                Listed By
              </span>
              <div className="text-sm font-extrabold text-slate-800 mt-1">
                {property.sellerName}
              </div>
            </div>
          </div>

          {property.images && property.images.length > 0 && (
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900">
              {property.images.length > 1 && (
                <div className="absolute top-3 left-3 right-3 z-10 flex gap-1.5">
                  {property.images.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImgIdx(idx)}
                      className={`h-1 flex-1 rounded-full transition cursor-pointer ${
                        idx === activeImgIdx ? "bg-white" : "bg-white/40"
                      }`}
                    />
                  ))}
                </div>
              )}

              <img
                src={property.images[activeImgIdx] || property.images[0]}
                alt={`${property.title} - Photo ${activeImgIdx + 1}`}
                onClick={() => {
                  setZoomImg(
                    property.images![activeImgIdx] || property.images![0]
                  );
                  setZoomScale(1);
                }}
                className="w-full h-64 sm:h-72 object-cover cursor-zoom-in"
              />

              {property.images.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setActiveImgIdx((i) =>
                        i === 0 ? property.images!.length - 1 : i - 1
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() =>
                      setActiveImgIdx((i) =>
                        i === property.images!.length - 1 ? 0 : i + 1
                      )
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 hover:bg-black/70 text-white cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              <div className="absolute bottom-3 right-3 bg-black/60 text-white text-xs font-bold px-2.5 py-1 rounded-lg pointer-events-none">
                {activeImgIdx + 1} / {property.images.length} • Click to Zoom
              </div>
            </div>
          )}

          <p className="text-sm text-slate-700 leading-relaxed">
            {property.description}
          </p>

          {Object.keys(property.specificDetails || {}).length > 0 && (
            <div>
              <h4 className="text-xs font-extrabold uppercase text-slate-500 mb-2">
                {PROPERTY_CATEGORIES[property.category]?.label} Specifications
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(property.specificDetails).map(([key, val]) => (
                  <div
                    key={key}
                    className="p-3 rounded-xl border border-slate-200 bg-white flex flex-col"
                  >
                    <span className="text-[11px] uppercase font-bold text-slate-400">
                      {key.replace(/([A-Z])/g, " $1")}
                    </span>
                    <span className="text-sm font-bold text-slate-900 mt-0.5">
                      {val}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
            <div className="flex items-center gap-3">
              <button
                onClick={onToggleWishlist}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Heart
                  className={`w-4 h-4 ${isWishlisted ? "fill-rose-600 text-rose-600" : ""}`}
                />
                <span>{isWishlisted ? "Saved" : "Save"}</span>
              </button>
              <button
                onClick={onReport}
                className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5" /> Report
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={`tel:${ADMIN_CONTACT_PHONE}`}
                className="px-4 py-3 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-[#0F5132] font-bold text-sm flex items-center gap-1.5 transition"
              >
                <Phone className="w-4 h-4" />
                <span>Contact</span>
              </a>
              <button
                onClick={onEnquire}
                className="px-6 py-3 rounded-xl bg-[#0F5132] hover:bg-emerald-800 text-white font-extrabold text-sm flex items-center gap-2 shadow-lg cursor-pointer"
              >
                <MessageCircle className="w-4 h-4 text-amber-300" />
                <span>Send Enquiry via SJ Platform</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {zoomImg && (
        <div
          onClick={() => setZoomImg(null)}
          onWheel={(e) => {
            e.preventDefault();
            setZoomScale((s) =>
              Math.min(4, Math.max(0.5, s - e.deltaY * 0.001))
            );
          }}
          className="fixed inset-0 z-[60] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 touch-pinch-zoom"
        >
          <button
            onClick={() => setZoomImg(null)}
            className="fixed top-5 right-5 p-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white cursor-pointer z-10"
          >
            <X className="w-6 h-6" />
          </button>
          <img
            src={zoomImg}
            alt="Zoomed property"
            onClick={(e) => e.stopPropagation()}
            style={{ transform: `scale(${zoomScale})` }}
            className="transition-transform duration-100 rounded-xl max-w-[92vw] max-h-[88vh] object-contain touch-pinch-zoom"
          />
        </div>
      )}
    </div>
  );
}

function EnquiryGatewayModal({
  property,
  onClose,
  onSubmitEnquiry,
}: {
  property: Property;
  onClose: () => void;
  onSubmitEnquiry: (e: Enquiry) => Promise<void>;
}) {
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [agreed, setAgreed] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreed) return;
    await onSubmitEnquiry({
      id: `ENQ-${Math.floor(400 + Math.random() * 599)}`,
      propertyId: property.id,
      propertyTitle: property.title,
      buyerName: buyerName || "Verified Buyer",
      buyerPhone: buyerPhone || "+91 98290-XXXXX",
      sellerName: property.sellerName,
      channel: "SJ Platform + WhatsApp Gateway",
      commissionAgreed: true,
      status: "Routed to Seller",
      date: new Date().toISOString().slice(0, 10),
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold uppercase text-[#0F5132] flex items-center gap-1">
            <Lock className="w-3.5 h-3.5 text-[#D97706]" /> SJ Verified Lead
            Gateway
          </span>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h3 className="font-extrabold text-lg text-slate-900">
          Connect with Seller for {property.id}
        </h3>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <input
            type="text"
            required
            placeholder="Your Full Name *"
            value={buyerName}
            onChange={(e) => setBuyerName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <input
            type="tel"
            required
            placeholder="Mobile / WhatsApp Number *"
            value={buyerPhone}
            onChange={(e) => setBuyerPhone(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
          <label className="flex items-start gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200 cursor-pointer">
            <input
              type="checkbox"
              required
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="mt-0.5 accent-[#0F5132]"
            />
            <span className="text-[11px] text-amber-950 font-semibold">
              I agree to SJ Properties Group’s 1% Commission Agreement.
            </span>
          </label>
          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-[#0F5132] hover:bg-emerald-800 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg cursor-pointer"
          >
            <Send className="w-4 h-4 text-amber-300" />
            <span>Verify & Send Enquiry</span>
          </button>
        </form>
      </div>
    </div>
  );
}

function ReportListingModal({
  property,
  onClose,
  onSubmitReport,
}: {
  property: Property;
  onClose: () => void;
  onSubmitReport: (reason: string) => Promise<void>;
}) {
  const [reason, setReason] = useState("Incorrect Price / Area Details");

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-base text-rose-700 flex items-center gap-1.5">
            <AlertTriangle className="w-5 h-5" /> Report Listing ({property.id})
          </h3>
          <button onClick={onClose} className="cursor-pointer">
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        <select
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm font-semibold"
        >
          <option>Incorrect Price / Area Details</option>
          <option>Property Already Sold / Rented</option>
          <option>Duplicate / Fake Listing</option>
          <option>Disputed Jamabandi / Patta Ownership</option>
        </select>

        <button
          onClick={() => onSubmitReport(reason)}
          className="w-full py-2.5 rounded-xl bg-rose-600 text-white font-bold text-sm cursor-pointer"
        >
          Submit Report to SJ Admin
        </button>
      </div>
    </div>
  );
}

function ComparisonModal({
  properties,
  onRemove,
  onClose,
  onEnquire,
}: {
  properties: Property[];
  onRemove: (id: string) => void;
  onClose: () => void;
  onEnquire: (p: Property) => void;
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-5xl w-full p-6 shadow-2xl space-y-5 my-8">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="font-extrabold text-xl text-slate-900 flex items-center gap-2">
            <ArrowLeftRight className="w-5 h-5 text-[#D97706]" />
            <span>Side-by-Side Property Comparison ({properties.length}/3)</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {properties.map((p) => (
            <div
              key={p.id}
              className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/50"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#0F5132]">
                  {p.id}
                </span>
                <button
                  onClick={() => onRemove(p.id)}
                  className="text-xs text-rose-600 font-bold cursor-pointer"
                >
                  Remove
                </button>
              </div>
              <h4 className="font-extrabold text-sm text-slate-900 line-clamp-2">
                {p.title}
              </h4>
              <div className="text-lg font-extrabold text-[#0F5132]">
                {formatINR(p.priceINR)}
              </div>
              <button
                onClick={() => onEnquire(p)}
                className="w-full py-2 rounded-xl bg-[#0F5132] text-white text-xs font-bold cursor-pointer"
              >
                Enquire Now
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
