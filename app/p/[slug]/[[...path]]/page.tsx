import MedicineDetailPage from "@/app/medicines/[slug]/page";
import MedicinesLayout from "@/app/medicines/layout";
import ServiceDetailPage from "@/app/services/[slug]/page";
import ServicesLayout from "@/app/services/layout";
import GuestOrderPage from "@/app/order/page";
import OrderLayout from "@/app/order/layout";
import RefillPage from "@/app/refill/page";
import CareersPage from "@/app/careers/page";
import ContactPage from "@/app/contact/page";
import DeliveryPage from "@/app/delivery/page";
import FaqPage from "@/app/faq/page";
import VaccinationHubPage from "@/app/vaccinations/page";
import VaccinationsLayout from "@/app/vaccinations/layout";
import VaccineDetailPage from "@/app/vaccinations/[slug]/page";
import VaccinationBookingPage from "@/app/vaccinations/book/page";
import VaccinationSchedulePage from "@/app/vaccinations/schedule/page";
import HealthScreeningsPage from "@/app/screenings/page";
import ScreeningsLayout from "@/app/screenings/layout";
import PreventivePage from "@/app/preventive/page";
import PreventiveLayout from "@/app/preventive/layout";
import HowDoYouFeelPage from "@/app/how-do-you-feel/page";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Store, MapPin, ArrowUpRight, Phone, Camera, ShieldCheck } from "lucide-react";
import { publicPharmacyProfile } from "@/app/lib/services/public-pharmacy-profile";
import { publicStorefrontMedicines, publicStorefrontServices } from "@/app/lib/services/public-storefront-catalog";
import { publicStorefrontRoute } from "@/app/lib/public-storefront";
import { prismaUnscoped } from "@/app/lib/db";
import { buildPublicInventoryWhere } from "@/app/lib/services/public-medication-visibility";
import { resolvePharmacyCover } from "@/app/lib/media-fallbacks";
import ThemeToggle from "@/app/components/ThemeProvider";
import styles from "../Storefront.module.css";
import { StorefrontMedicineShelf, StorefrontServiceShelf } from "../StorefrontShelf";

export const dynamic = "force-dynamic";
type Props = {
  params: Promise<{ slug: string; path?: string[] }>;
  searchParams: Promise<{
    q?: string;
    page?: string;
    medicationId?: string;
    slug?: string;
    vaccine?: string;
    campaign?: string;
    inventoryId?: string;
    medicine?: string;
    name?: string;
    pharmacy?: string;
    service?: string;
  }>;
};
const sections = [
  ["", "Overview"],
  ["about", "About"],
  ["medicines", "Medicines"],
  ["services", "Services"],
  ["vaccinations", "Vaccinations"],
  ["screenings", "Screenings"],
  ["preventive", "Preventive"],
  ["how-do-you-feel", "Care Check-in"],
  ["delivery", "Delivery"],
  ["faq", "FAQ"],
  ["careers", "Careers"],
  ["gallery", "Gallery"],
  ["location", "Visit"],
  ["contact", "Contact"],
];

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, path } = await params;
  const route = publicStorefrontRoute(path);
  if (!route) notFound();
  const data = await publicPharmacyProfile(slug);
  if (!data) notFound();
  const p = data.profile;

  if (route.section === "medicines" && route.detail) {
    const med = await prismaUnscoped.pharmacyInventory.findFirst({
      where: buildPublicInventoryWhere({
        slug: route.detail,
        pharmacyId: p.id,
      }),
      include: {
        medicationMaster: { select: { name: true, description: true, imageUrl: true } },
      },
    });
    if (!med) notFound();
    const medTitle = `${med.medicationMaster.name} · ${p.name}`;
    const medDesc = med.medicationMaster.description || `Buy ${med.medicationMaster.name} online at ${p.name}.`;
    const medImages = med.medicationMaster.imageUrl ? [med.medicationMaster.imageUrl] : p.coverImageUrl ? [p.coverImageUrl] : [];
    return {
      title: { absolute: medTitle },
      description: medDesc,
      alternates: { canonical: `/p/${p.slug}/medicines/${encodeURIComponent(med.slug)}` },
      openGraph: { title: medTitle, description: medDesc, images: medImages },
      twitter: { title: medTitle, description: medDesc, images: medImages },
    };
  }

  const sectionNames: Record<string, string> = {
    home: "Overview",
    "how-do-you-feel": "How Do You Feel?",
    screenings: "Health Screenings",
    preventive: "Preventive Health",
    vaccinations: "Vaccinations",
  };
  const sectionTitle = sectionNames[route.section] || (route.section[0].toUpperCase() + route.section.slice(1));
  const title = `${sectionTitle} · ${p.name}`;
  const description = p.description || `Explore medicines, services and visiting information published by ${p.name}.`;
  const images = p.coverImageUrl ? [p.coverImageUrl] : [];
  const canonical =
    route.section === "home"
      ? `/pharmacies/${p.slug}`
      : `/p/${p.slug}${path?.length ? `/${path.map(encodeURIComponent).join("/")}` : ""}`;
  return {
    title: { absolute: title },
    description,
    alternates: { canonical },
    openGraph: { title, description, images },
    twitter: { title, description, images },
  };
}

export default async function PublicStorefrontPage({ params, searchParams }: Props) {
  const { slug, path } = await params;
  const route = publicStorefrontRoute(path);
  if (!route) notFound();
  const data = await publicPharmacyProfile(slug);
  if (!data) notFound();
  const { profile: p, gallery, hasPhone, hasEmail, hasWhatsapp } = data;
  const base = `/p/${p.slug}`;
  const { section, detail } = route;
  const search = await searchParams;
  const q = typeof search.q === "string" ? search.q.trim().slice(0, 120) : "";
  const parsedPage = Number(search.page);
  const page = Number.isSafeInteger(parsedPage) && parsedPage > 0 && parsedPage <= 10000 ? parsedPage : 1;
  if (section === "medicines" && detail) {
    return (
      <MedicinesLayout>
        {await MedicineDetailPage({ params: Promise.resolve({ slug: detail, pharmacySlug: slug }) })}
      </MedicinesLayout>
    );
  }
  if (section === "services" && detail) {
    return (
      <ServicesLayout>
        {await ServiceDetailPage({ params: Promise.resolve({ slug: detail }) })}
      </ServicesLayout>
    );
  }
  if (section === "order") {
    return (
      <OrderLayout>
        {await GuestOrderPage({ searchParams: Promise.resolve(search) })}
      </OrderLayout>
    );
  }
  if (section === "refill") return RefillPage({ searchParams: Promise.resolve({ inventoryId: search.inventoryId }) });
  if (section === "careers") return CareersPage();
  if (section === "contact") return ContactPage();
  if (section === "delivery") return DeliveryPage();
  if (section === "faq") return FaqPage();
  if (section === "vaccinations") {
    let content: ReactNode;
    if (detail === "book") {
      content = await VaccinationBookingPage({
        searchParams: Promise.resolve({ vaccine: search.vaccine, campaign: search.campaign }),
      });
    } else if (detail === "schedule") {
      content = await VaccinationSchedulePage();
    } else if (detail) {
      content = await VaccineDetailPage({ params: Promise.resolve({ slug: detail }) });
    } else {
      content = await VaccinationHubPage();
    }
    return <VaccinationsLayout>{content}</VaccinationsLayout>;
  }
  if (section === "screenings") {
    return <ScreeningsLayout>{await HealthScreeningsPage()}</ScreeningsLayout>;
  }
  if (section === "preventive") {
    return <PreventiveLayout>{await PreventivePage()}</PreventiveLayout>;
  }
  if (section === "how-do-you-feel") {
    return await HowDoYouFeelPage({
      searchParams: Promise.resolve({ pharmacy: slug }),
    });
  }
  const medicines = section === "medicines" ? await publicStorefrontMedicines(slug, detail ? "" : q, page, detail) : null;
  const services = section === "services" ? await publicStorefrontServices(slug, detail) : null;
  if (detail && !(medicines?.length || services?.length)) notFound();
  const hasLocation = Boolean(p.address.street || p.address.city || (p.latitude != null && p.longitude != null));
  let mapsEmbed = "";
  try {
    const url = new URL(p.mapsEmbed);
    if (url.protocol === "https:" && ["www.google.com", "maps.google.com"].includes(url.hostname)) mapsEmbed = url.href;
  } catch {}
  const pageLink = (next: number) => `${base}/medicines?${new URLSearchParams({ ...(q ? { q } : {}), page: String(next) })}`;
  const catalogue = section === "medicines" || section === "services";
  return (
    <div className={`${styles.storefront} ${catalogue ? styles.catalogue : ""}`}>
      <div className={styles.networkBar}>
        <div className={styles.networkBarInner}>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <ShieldCheck size={14} aria-hidden />
            Powered by Afyvia Pharmacy Network
          </span>
          <Link href="/medicines" className={styles.networkBarLink}>
            Search all pharmacies <ArrowUpRight size={13} aria-hidden />
          </Link>
        </div>
      </div>
      <div className={styles.headerWrap}>
        <header className={styles.header}>
          <Link href={base} className={styles.identity}>
            {p.logoUrl ? (
              <Image src={p.logoUrl} alt="" width={40} height={40} unoptimized />
            ) : (
              <span className={styles.identityIcon} aria-hidden>
                <Store size={20} />
              </span>
            )}
            <span className={styles.identityText}>
              {p.name}
              <small>Licensed pharmacy storefront</small>
            </span>
          </Link>
          <div className={styles.headerActions}>
            <Link href={`/pharmacies/${p.slug}`} className={styles.network} title="View full profile and map directions">
              Profile &amp; directions <ArrowUpRight size={14} aria-hidden />
            </Link>
            <ThemeToggle compact />
          </div>
        </header>
      </div>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <div className={styles.navWrap}>
        <nav className={styles.nav} aria-label={`${p.name} pages`} data-lenis-prevent-horizontal>
          {sections.map(([part, label]) => (
            <Link key={part} href={`${base}${part ? `/${part}` : ""}`} aria-current={(part || "home") === section ? "page" : undefined}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
      <main id="main-content" className={styles.main} tabIndex={-1}>
        <p className={styles.eyebrow}>{p.name} · {detail ? section : section === "home" ? "Storefront" : section}</p>
        <h1>{detail ? medicines?.[0]?.medicationMaster.name || services?.[0]?.title : section === "home" ? p.name : section === "location" ? "Plan your visit" : `${section[0].toUpperCase()}${section.slice(1)} at ${p.name}`}</h1>
        {section === "home" && (
          <section className={styles.hero}>
            <div>
              <p className={styles.lead}>{p.tagline || p.description || "Browse medicines, clinical services, and visiting hours published by this pharmacy."}</p>
              {hasLocation && (
                <p className={styles.location}>
                  <MapPin size={17} aria-hidden />
                  <span>{p.address.full}</span>
                </p>
              )}
              <div className={styles.actions}>
                <Link href={`${base}/medicines`}>
                  Browse medicines <ArrowUpRight size={17} aria-hidden />
                </Link>
                <Link href={`${base}/location`}>Plan a visit</Link>
              </div>
            </div>
            <div className={styles.cover}>
              <Image
                src={resolvePharmacyCover(p.coverImageUrl, p.slug)}
                alt={`${p.name}, pharmacy interior and dispensary`}
                fill
                priority
                unoptimized
                sizes="(max-width: 767px) 100vw, 50vw"
              />
              <div className={styles.coverScrim}>
                <ShieldCheck size={14} aria-hidden />
                <span>{p.address.city ? `${p.address.city} · ` : ""}Verified storefront</span>
              </div>
            </div>
          </section>
        )}
        {(section === "home" || section === "about") && <section className={styles.panel}><p className={styles.eyebrow}>About this pharmacy</p><h2>Care, close to you</h2><p className={styles.copy}>{p.about?.trim() || p.description?.trim() || "This pharmacy hasn’t published its story yet."}</p>{p.deliveryNotes && <><h3>Delivery information</h3><p className={styles.copy}>{p.deliveryNotes}</p></>}</section>}
        {section === "medicines" && <>
          <StorefrontMedicineShelf
            action={`${base}/medicines`}
            pharmacyName={p.name}
            initialQuery={q}
            medicines={(medicines ?? []).slice(0, 24).map((item) => ({
              id: item.id,
              name: item.medicationMaster.name,
              detail: [item.medicationMaster.genericName, item.medicationMaster.strengthDisplay, item.medicationMaster.packSize].filter(Boolean).join(" · "),
              imageUrl: item.medicationMaster.imageUrl,
              price: Number(item.price),
              prescriptionRequired: item.prescriptionRequired,
              category: item.medicationMaster.category,
              href: `${base}/medicines/${encodeURIComponent(item.slug)}`,
            }))}
          />
          {!detail && <nav className={styles.actions} aria-label="Medicine result pages">{page > 1 && <Link href={pageLink(page - 1)}>Previous</Link>}{medicines && medicines.length > 24 && <Link href={pageLink(page + 1)}>Next</Link>}</nav>}
        </>}
        {section === "services" && <StorefrontServiceShelf pharmacyName={p.name} services={(services ?? []).map((item) => ({
          id: item.id,
          title: item.title,
          short: item.short,
          description: item.description,
          duration: item.duration,
          imageUrl: item.imageUrl,
          price: item.price == null ? null : Number(item.price),
          bookable: item.bookable,
          href: `${base}/services/${encodeURIComponent(item.slug)}`,
        }))} />}
        {section === "gallery" && <><p className={styles.lead}>A look inside, through this pharmacy’s own photos.</p>{gallery.length ? <div className={styles.gallery}>{gallery.map((photo, index) => <figure key={`${photo.src}-${index}`}><a href={photo.src} target="_blank" rel="noopener noreferrer" aria-label={`Open ${photo.caption || `photo ${index + 1}`}`}><Image src={photo.src} alt={photo.alt} width={720} height={540} unoptimized /></a>{photo.caption && <figcaption>{photo.caption}</figcaption>}</figure>)}</div> : <div className={styles.empty}><Camera size={28} aria-hidden /><p>This pharmacy hasn’t published photos yet.</p></div>}</>}
        {section === "location" && <section className={styles.grid}>
          <div className={styles.panel}><h2>Find us</h2><p className={styles.copy}>{hasLocation ? p.address.full : "Address details haven’t been published yet."}</p>{hasLocation && <a className={styles.textLink} href={p.mapsDirections} target="_blank" rel="noopener noreferrer">Get directions <ArrowUpRight size={14} aria-hidden /></a>}{hasLocation && p.latitude == null && <p className={styles.note}>Directions use the published address; an exact map pin hasn’t been provided.</p>}{mapsEmbed && <iframe className={styles.map} src={mapsEmbed} title={`Map of ${p.name}`} loading="lazy" referrerPolicy="no-referrer" />}</div>
          <div className={styles.panel}><h2>Opening hours</h2>{p.hours.length ? <dl className={styles.hours}>{p.hours.map((hour, index) => <div key={`${hour.day}-${index}`}><dt>{hour.day}</dt><dd>{hour.time}</dd></div>)}</dl> : <p className={styles.copy}>Hours haven’t been published yet. Check with the pharmacy before you visit.</p>}</div>
        </section>}
        <section className={styles.contact}><div><p className={styles.eyebrow}>Talk to {p.name}</p><h2>Have a question? Reach out directly.</h2></div><div className={styles.actions}>{hasPhone && <a href={p.phoneHref}><Phone size={16} aria-hidden />{p.phone}</a>}{hasEmail && <a href={`mailto:${p.email}`}>Email pharmacy</a>}{hasWhatsapp && <a href={p.whatsappHref} target="_blank" rel="noopener noreferrer">WhatsApp <ArrowUpRight size={14} aria-hidden /></a>}{!hasPhone && !hasEmail && !hasWhatsapp && <p className={styles.note}>Contact details haven’t been published yet.</p>}</div></section>
      </main>
      <div className={styles.footerWrap}>
        <footer className={styles.footer}>
          <span className="font-semibold text-[#f1f5f9]">{p.name}</span>
          <div>
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/pharmacies">Afyvia Pharmacy Network</Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
