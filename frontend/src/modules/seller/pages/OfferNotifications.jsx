import React, { useCallback, useEffect, useRef, useState } from "react";
import { BellRing, ImagePlus, Loader2, Send, Users, X, Clock } from "lucide-react";
import Card from "@shared/components/ui/Card";
import Button from "@shared/components/ui/Button";
import SearchableSelect from "@shared/components/ui/SearchableSelect";
import ImageSpecHint, { checkImageSpec } from "@shared/components/ui/ImageSpecHint";
import { useToast } from "@shared/components/ui/Toast";
import { useSettings } from "@core/context/SettingsContext";
import { sellerApi } from "../services/sellerApi";

const TITLE_MAX = 50;
const MESSAGE_MAX = 200;
const MAX_IMAGE_BYTES = 1024 * 1024;

const LINK_OPTIONS = [
  { id: "offers", label: "Offers page" },
  { id: "product", label: "A product" },
  { id: "home", label: "Home page" },
];

const STATUS_STYLES = {
  sending: "bg-amber-50 text-amber-700",
  sent: "bg-emerald-50 text-emerald-700",
  failed: "bg-rose-50 text-rose-700",
};

// Turns the server's delivery error into something a seller can act on
const explainFailure = (reason = "") => {
  if (/not configured/i.test(reason)) return "Push notifications are not set up on the server yet. Please contact the admin.";
  if (/no active push tokens/i.test(reason)) return "These customers have turned off or lost notifications on their devices.";
  if (/failed to deliver|all notification sends failed/i.test(reason)) return "These customers' devices are no longer registered for notifications.";
  return reason ? "Could not reach customers' devices. Please try again later." : "";
};

const formatDateTime = (value) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

const extractList = (res) => {
  const raw = res?.data?.result ?? res?.data?.results ?? res?.data;
  if (Array.isArray(raw)) return raw;
  return Array.isArray(raw?.items) ? raw.items : [];
};

const OfferNotifications = () => {
  const { showToast: showToastRaw } = useToast();
  // showToast is recreated on every render; keep effects from re-running because of it
  const toastRef = useRef(showToastRaw);
  toastRef.current = showToastRaw;
  const showToast = useCallback((...args) => toastRef.current(...args), []);
  const { settings } = useSettings();
  const appName = settings?.appName || "App";
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [linkType, setLinkType] = useState("offers");
  const [productId, setProductId] = useState("");
  const [products, setProducts] = useState([]);
  const [isSending, setIsSending] = useState(false);

  const [overview, setOverview] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadOverview = useCallback(async () => {
    try {
      const res = await sellerApi.getPromotions();
      setOverview(res.data?.result || null);
    } catch (error) {
      showToast(error?.response?.data?.message || "Could not load offer notifications", "error");
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  // A send finishes in the background; refresh while any is still going out
  const hasSending = overview?.history?.some((item) => item.status === "sending");
  useEffect(() => {
    if (!hasSending) return undefined;
    const timer = setInterval(loadOverview, 4000);
    return () => clearInterval(timer);
  }, [hasSending, loadOverview]);

  useEffect(() => {
    if (linkType !== "product" || products.length) return;
    sellerApi
      .getProducts({ page: 1, limit: 100 })
      .then((res) => setProducts(extractList(res).filter((p) => p.status === "active")))
      .catch(() => showToast("Could not load your products", "error"));
  }, [linkType, products.length, showToast]);

  const clearImage = () => {
    setImageFile(null);
    setImagePreview("");
  };

  const handleImageSelect = (event) => {
    const file = event.target.files?.[0];
    if (event.target) event.target.value = "";
    if (!file) return;
    if (!String(file.type || "").startsWith("image/")) {
      showToast("Please choose an image file", "warning");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      showToast("Image must be 1 MB or smaller so phones can show it", "warning");
      return;
    }
    checkImageSpec(file, "notification").then((warning) => warning && showToast(warning, "warning"));
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(String(e?.target?.result || ""));
    reader.readAsDataURL(file);
  };

  const remaining = overview?.limit?.remaining ?? 0;
  const reachable = overview?.audience?.reachable ?? 0;
  const canSend =
    !isSending &&
    title.trim() &&
    message.trim() &&
    remaining > 0 &&
    reachable > 0 &&
    (linkType !== "product" || productId);

  const handleSend = async () => {
    if (!canSend) return;
    setIsSending(true);
    try {
      let imageUrl = "";
      if (imageFile) {
        const uploadRes = await sellerApi.uploadPromotionImage(imageFile);
        imageUrl = uploadRes.data?.result?.secureUrl || uploadRes.data?.result?.url || "";
        if (!imageUrl) throw new Error("Image upload failed. Please try again.");
      }
      const res = await sellerApi.sendPromotion({
        title: title.trim(),
        message: message.trim(),
        imageUrl,
        linkType,
        ...(linkType === "product" ? { productId } : {}),
      });
      showToast(res.data?.message || "Offer notification is on its way", "success");
      setTitle("");
      setMessage("");
      clearImage();
      setLinkType("offers");
      setProductId("");
      loadOverview();
    } catch (error) {
      showToast(error?.response?.data?.message || error.message || "Could not send the notification", "error");
    } finally {
      setIsSending(false);
    }
  };

  const productOptions = products.map((p) => ({ value: p._id, label: p.name }));
  const shopName = overview?.shopName || "Your shop";
  const previewTitle = title.trim() || "Your offer title";
  const previewMessage = message.trim() || "Tell customers what the offer is, e.g. 20% off on all fruits today only.";

  return (
    <div className="ds-section-spacing animate-in fade-in slide-in-from-bottom-4 pb-20 duration-700">
      <div className="mb-6">
        <h1 className="ds-h1">Offer Notifications</h1>
        <p className="ds-description">
          Tell your customers about a new offer. They get it as a phone notification with your image.
        </p>
      </div>

      {/* Audience and daily limit */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-lg border border-slate-100 bg-white p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Users size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Customers who will get it</p>
            <p className="text-xl font-bold text-slate-900">
              {isLoading ? "…" : reachable.toLocaleString("en-IN")}
            </p>
            {!isLoading && (
              <p className="text-xs text-slate-500">
                of {Number(overview?.audience?.customers || 0).toLocaleString("en-IN")} who have ordered from you
                (others haven't allowed notifications)
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-lg border border-slate-100 bg-white p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            <Clock size={20} />
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Sends left today</p>
            <p className="text-xl font-bold text-slate-900">
              {isLoading ? "…" : `${remaining} of ${overview?.limit?.perDay ?? 0}`}
            </p>
            <p className="text-xs text-slate-500">Counted over the last 24 hours</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Form */}
        <Card title="New offer notification" className="lg:col-span-3">
          <div className="space-y-5">
            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="promo-title" className="text-sm font-semibold text-slate-700">Title</label>
                <span className="text-xs text-slate-400">{title.length}/{TITLE_MAX}</span>
              </div>
              <input
                id="promo-title"
                value={title}
                maxLength={TITLE_MAX}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Weekend sale: 20% off"
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label htmlFor="promo-message" className="text-sm font-semibold text-slate-700">Message</label>
                <span className="text-xs text-slate-400">{message.length}/{MESSAGE_MAX}</span>
              </div>
              <textarea
                id="promo-message"
                rows={3}
                value={message}
                maxLength={MESSAGE_MAX}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Fresh fruits and vegetables at 20% off until Sunday. Order now!"
                className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div>
              <p className="mb-1.5 text-sm font-semibold text-slate-700">Offer image <span className="font-normal text-slate-400">(optional)</span></p>
              {imagePreview ? (
                <div className="relative overflow-hidden rounded-lg border border-slate-200">
                  <img src={imagePreview} alt="Offer" className="aspect-[2/1] w-full object-cover" />
                  <button
                    type="button"
                    onClick={clearImage}
                    className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/75"
                    aria-label="Remove image"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex aspect-[2/1] w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-200 text-slate-500 transition hover:border-primary hover:text-primary"
                >
                  <ImagePlus size={28} />
                  <span className="text-sm font-semibold">Upload image</span>
                </button>
              )}
              <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleImageSelect} />
              <ImageSpecHint type="notification" className="mt-2" />
            </div>

            <div>
              <p className="mb-1.5 text-sm font-semibold text-slate-700">When tapped, open</p>
              <div className="flex flex-wrap gap-2">
                {LINK_OPTIONS.map((option) => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setLinkType(option.id)}
                    className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                      linkType === option.id
                        ? "border-primary bg-primary text-white"
                        : "border-slate-200 text-slate-600 hover:border-slate-300"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
              {linkType === "product" && (
                <div className="mt-3">
                  <SearchableSelect
                    value={productId}
                    onChange={setProductId}
                    options={productOptions}
                    placeholder="Choose one of your products"
                  />
                </div>
              )}
            </div>

            {!isLoading && reachable === 0 && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
                None of your customers can receive notifications yet. Customers appear here after they order
                from you and allow notifications.
              </p>
            )}
            {!isLoading && reachable > 0 && remaining === 0 && (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
                You've used today's offer notifications. You can send more within 24 hours of your earliest send today.
              </p>
            )}

            <Button onClick={handleSend} disabled={!canSend} isLoading={isSending} className="w-full gap-2">
              {!isSending && <Send size={16} />}
              {isSending ? "Sending…" : `Send to ${reachable.toLocaleString("en-IN")} customers`}
            </Button>
          </div>
        </Card>

        {/* Phone preview */}
        <div className="lg:col-span-2">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Preview on a phone</p>
          <div className="rounded-[2rem] bg-slate-900 p-3 shadow-xl">
            <div className="rounded-[1.5rem] bg-slate-100 p-3">
              <div className="overflow-hidden rounded-2xl bg-white shadow-sm">
                <div className="flex items-start gap-3 p-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-white">
                    <BellRing size={18} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[11px] font-semibold uppercase tracking-wide text-slate-500">{appName}</p>
                      <p className="shrink-0 text-[11px] text-slate-400">now</p>
                    </div>
                    <p className="mt-0.5 text-sm font-bold text-slate-900 break-words">
                      {shopName}: {previewTitle}
                    </p>
                    <p className="mt-0.5 text-[13px] leading-snug text-slate-600 break-words">{previewMessage}</p>
                  </div>
                </div>
                {imagePreview && (
                  <img src={imagePreview} alt="" className="aspect-[2/1] w-full object-cover" />
                )}
              </div>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Your shop name is added before the title so customers know who the offer is from.
          </p>
        </div>
      </div>

      {/* History */}
      <Card title="Sent notifications" subtitle="Your last 30 offer notifications" className="mt-6">
        {isLoading ? (
          <div className="flex justify-center py-8 text-slate-400"><Loader2 className="animate-spin" /></div>
        ) : !overview?.history?.length ? (
          <p className="py-6 text-center text-sm text-slate-500">You haven't sent any offer notifications yet.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {overview.history.map((item) => (
              <li key={item._id} className="flex items-center gap-4 py-3">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt="" className="h-12 w-20 shrink-0 rounded-md object-cover" />
                ) : (
                  <div className="flex h-12 w-20 shrink-0 items-center justify-center rounded-md bg-slate-100 text-slate-400">
                    <BellRing size={18} />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-slate-900">{item.title}</p>
                  <p className="truncate text-xs text-slate-500">{item.message}</p>
                  {item.status === "failed" && explainFailure(item.failureReason) && (
                    <p className="mt-0.5 text-[11px] font-medium text-rose-600">{explainFailure(item.failureReason)}</p>
                  )}
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {formatDateTime(item.createdAt)} · Opens {item.linkType === "product" ? item.product?.name || "a product" : LINK_OPTIONS.find((o) => o.id === item.linkType)?.label.toLowerCase()}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${STATUS_STYLES[item.status] || ""}`}>
                    {item.status}
                  </span>
                  <p className="mt-1 text-xs text-slate-500">
                    {item.status === "sending"
                      ? `to ${item.targetedUsers} customers`
                      : `${item.delivered} of ${item.targetedUsers} delivered`}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
};

export default OfferNotifications;
