import {registeredAddress,type Registration} from "@/lib/company-registration"
import type { SiteContent } from "@/lib/site-content"
import React from "react";
import Link from "next/link";
import { SmlabLogo } from "./SmlabLogo";

export interface FooterContactProps {
  companyName: string;
  registration?: Registration | null;
  domain: string;
  officeAddress: string;
  workshopAddress: string;
  hotline: string;
  email: string;
  supportEmail: string;
  workingHours: string;
}

export function PublicFooter({ contact, content }: { contact: FooterContactProps; content:SiteContent }) {
  const legal=contact.registration;
  return (
    <footer className="max-md:[&_a]:min-h-[44px] max-md:[&_a]:flex max-md:[&_a]:items-center bg-surface border-t border-outline mt-auto">
      <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-12 grid grid-cols-1 md:grid-cols-12 gap-gutter-xl">
        <div className="md:col-span-5 flex flex-col gap-3">
          <SmlabLogo height={34} />
          <p className="font-title text-title-sm text-on-surface mt-1 break-words">{legal?.legalName || contact.companyName}</p>
          {legal && <dl className="space-y-1.5 border-b border-outline pb-3 text-body-sm text-on-surface-subtle break-words">
            <div><dt className="inline font-semibold text-on-surface">Mã số thuế </dt><dd className="inline font-mono">{legal.taxId}</dd></div>
            <div><dt className="inline font-semibold text-on-surface">Nơi cấp giấy đăng ký doanh nghiệp </dt><dd className="inline">{legal.issuer}</dd></div>
            <div><dt className="inline font-semibold text-on-surface">Trụ sở đăng ký </dt><dd className="inline">{registeredAddress(legal)}</dd></div>
          </dl>}
          <div className="text-body-sm text-on-surface-subtle flex flex-col gap-1.5">
            <p>
              <strong className="text-on-surface">Văn phòng:</strong> {contact.officeAddress}
            </p>
            <p>
              <strong className="text-on-surface">Xưởng kỹ thuật:</strong> {contact.workshopAddress}
            </p>
            <p>
              <strong className="text-on-surface">Điện thoại:</strong>{" "}
              <span className="font-mono">{contact.hotline}</span> ·{" "}
              <strong className="text-on-surface">Email:</strong> {contact.email}
            </p>
            <p className="text-on-surface-muted">
              <strong className="text-on-surface">Giờ làm việc:</strong> {contact.workingHours}
            </p>
          </div>
        </div>

        <div className="md:col-span-2 flex flex-col gap-2">
          <h2 className="font-title text-title-sm text-on-surface mb-1">{content.exploreTitle}</h2>
          {content.explore.map(link=><Link key={link.href} href={link.href} className="text-body-sm text-on-surface-subtle hover:text-primary">{link.label}</Link>)}
        </div>

        <div className="md:col-span-3 flex flex-col gap-2">
          <h2 className="font-title text-title-sm text-on-surface mb-1">{content.supportTitle}</h2>
          {content.support.map(link=><Link key={link.href} href={link.href} className="text-body-sm text-on-surface-subtle hover:text-primary">{link.label}</Link>)}
          <span className="text-label-md text-on-surface-muted pt-1">
            Hỗ trợ kỹ thuật: {contact.supportEmail}
          </span>
        </div>

        <div className="md:col-span-2 flex flex-col gap-3">
          <h2 className="font-title text-title-sm text-on-surface">Nội bộ</h2>
          <p className="text-body-sm text-on-surface-muted">
            Cổng làm việc dành cho cán bộ, kỹ sư SM-LAB.
          </p>
          <Link
            href="/admin/login"
            className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded border border-outline-strong bg-surface-canvas text-on-surface hover:border-primary hover:text-primary text-label-md font-medium w-fit"
          >
            <span aria-hidden="true" className="material-symbols-outlined text-title-md">shield_person</span>
            Cổng nhân viên
          </Link>
        </div>
      </div>

      <div className="border-t border-outline bg-surface-canvas">
        <div className="max-w-[1280px] mx-auto px-gutter-md lg:px-gutter-lg py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-label-md text-on-surface-muted">
          <span>© 2026 {legal?.legalName || contact.companyName} ({contact.domain}).</span>
          <span className="text-label-md">{content.tagline}</span>
        </div>
      </div>
    </footer>
  );
}
