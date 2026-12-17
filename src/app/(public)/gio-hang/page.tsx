import type { Metadata } from "next";
import { CartCheckout } from "@/components/CartCheckout";
import { pageFrame, pageTitle } from "@/components/PageFrame";
import { getSiteSettings } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Giỏ hàng và đặt hàng | SM-LAB",
  robots: { index: false, follow: true },
};

export const dynamic = "force-dynamic";

export default async function CartPage() {
  const settings = await getSiteSettings();
  return (
    <div className={pageFrame}>
      <h1 className={pageTitle}>Giỏ hàng</h1>
      <CartCheckout hotline={settings.hotline} workshopAddress={settings.workshopAddress} />
    </div>
  );
}
