"use client";

import { useEffect, useRef, type ReactNode } from "react";
import {
  ArrowRight,
  ArrowRightLeft,
  Bell,
  Bookmark,
  CalendarDays,
  ChartColumn,
  ChevronRight,
  Crown,
  Eye,
  FileText,
  Flame,
  House,
  IndianRupee,
  Info,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  UserRound,
  Users,
} from "lucide-react";
import { v2 } from "./copy";

const W = v2.how;
const STEP_ICON: Record<string, typeof Bell> = {
  match: Bell,
  enquiry: Mail,
  weekly: ChartColumn,
  premium: Phone,
  relocation: MapPin,
  interest: Users,
  delay: FileText,
};

/** Section 2: seven numbered steps, each with the app screen it describes. */
export function V2How() {
  const list = useRef<HTMLOListElement>(null);

  // Scroll reveal: each step (card, then its phone, then the screen's rows) plays once as it
  // comes into view. Content stays visible without JavaScript or with reduced motion.
  useEffect(() => {
    const ol = list.current;
    if (!ol || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    ol.dataset.reveal = "on";
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).classList.add("is-in");
          io.unobserve(e.target);
        }
      },
      { threshold: 0.3, rootMargin: "0px 0px -8% 0px" },
    );
    ol.querySelectorAll(".v2-step").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section id="how" className="v2-how" aria-labelledby="v2-how-h">
      <div className="v2-wrap">
        <h2 id="v2-how-h" className="v2-rule-h v2-how-h">
          {W.title}
        </h2>
        <p className="v2-how-sub">{W.sub}</p>
        <ol className="v2-steps" ref={list}>
          {W.steps.map((s, i) => {
            const Icon = STEP_ICON[s.id];
            return (
              <li key={s.id} className="v2-step">
                <div className="v2-step-text">
                  <span className="v2-step-n">
                    {i + 1}/{W.steps.length}
                  </span>
                  <h3>
                    <span className="v2-chip" aria-hidden="true">
                      <Icon />
                    </span>
                    {s.title}
                  </h3>
                  <p>{s.body}</p>
                </div>
                <div className="v2-step-phone" aria-hidden="true">
                  <Phone2>{SCREENS[s.id]}</Phone2>
                </div>
              </li>
            );
          })}
        </ol>
        <p className="v2-sample">{W.sample}</p>
      </div>
    </section>
  );
}

/* ---------- the phone and its screens (illustrations, not real data) ---------- */

function Phone2({ children }: { children: ReactNode }) {
  return (
    <div className="v2-phone">
      <span className="v2-phone-island" />
      <div className="v2-phone-screen">
        <div className="v2-sb">
          <span>10:24</span>
          <span className="v2-sb-icons" />
        </div>
        <div className="v2-ab">
          <span className="v2-ab-logo">iFindHouse</span>
          <Bell />
        </div>
        {children}
      </div>
    </div>
  );
}

const Banner = ({ icon, children, warm }: { icon: ReactNode; children: ReactNode; warm?: boolean }) => (
  <div className={`v2-s-banner${warm ? " is-warm" : ""}`}>
    {icon}
    <span>{children}</span>
  </div>
);
const Line = ({ icon, children }: { icon: ReactNode; children: ReactNode }) => (
  <div className="v2-s-line">
    {icon}
    <span>{children}</span>
  </div>
);
const Stat = ({ icon, label, value, tint }: { icon: ReactNode; label: string; value: string; tint?: "blue" | "amber" | "green" }) => (
  <div className={`v2-s-stat${tint ? ` is-${tint}` : ""}`}>
    <span className="v2-s-stat-l">
      {icon}
      {label}
    </span>
    <b>{value}</b>
  </div>
);

const homes = [
  { place: "Tenkasi", rent: "₹12,000", when: "Immediately available", photo: "/landing/home-courtallam.jpg" },
  { place: "Tirunelveli", rent: "₹14,000", when: "Available in 1 week", photo: "/landing/home-two-storey.jpg" },
  { place: "Sankarankovil", rent: "₹11,500", when: "Available in 15 days", photo: "/landing/home-gate.jpg" },
];

const SCREENS: Record<string, ReactNode> = {
  match: (
    <>
      <Banner icon={<Bell />}>
        <b>4 matches</b> to your requirement
      </Banner>
      {homes.map((h) => (
        <div key={h.place} className="v2-s-home">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={h.photo} alt="" width={30} height={26} />
          <span>
            <b>2 BHK House</b>
            <small>{h.place}</small>
            <small>{h.rent} / month</small>
          </span>
          <em>{h.when}</em>
          <ChevronRight />
        </div>
      ))}
    </>
  ),
  enquiry: (
    <>
      <Banner icon={<Mail />}>New enquiry received</Banner>
      <div className="v2-s-person">
        <UserRound />
        <span>
          <b>Priya</b>
          <small>From Tirunelveli</small>
        </span>
        <ChevronRight />
      </div>
      <Line icon={<House />}>Requirement: 2 BHK rental house</Line>
      <Line icon={<IndianRupee />}>Budget: ₹10,000 – ₹15,000</Line>
      <Line icon={<CalendarDays />}>Move-in: Within 15 days</Line>
      <Line icon={<Users />}>Family: 4 members</Line>
    </>
  ),
  weekly: (
    <>
      <Banner icon={<ChartColumn />}>This week&rsquo;s enquiries</Banner>
      <div className="v2-s-stats">
        <Stat icon={<Users />} label="Total enquiries" value="12" />
        <Stat icon={<Phone />} label="To contact" value="5" tint="amber" />
        <Stat icon={<CalendarDays />} label="Visits" value="3" tint="blue" />
        <Stat icon={<MessageCircle />} label="In touch" value="4" tint="green" />
      </div>
      <p className="v2-s-cap">Weekly trend (enquiries)</p>
      <svg className="v2-s-chart" viewBox="0 0 200 60" preserveAspectRatio="none">
        <path d="M4 50 L34 44 L64 47 L94 36 L124 38 L154 24 L196 10" />
        {[
          [4, 50],
          [34, 44],
          [64, 47],
          [94, 36],
          [124, 38],
          [154, 24],
          [196, 10],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="2.6" />
        ))}
      </svg>
    </>
  ),
  premium: (
    <>
      <Banner icon={<Crown />} warm>
        Premium tenant unlocked direct contact
      </Banner>
      <div className="v2-s-person">
        <UserRound />
        <span>
          <b>
            Arun K. <i className="v2-s-badge">Premium tenant</i>
          </b>
          <small>Interested in your 2 BHK house</small>
        </span>
      </div>
      <Line icon={<Info />}>Premium tenants can contact property owners directly.</Line>
      <div className="v2-s-actions">
        <span className="is-solid">
          <Phone /> Call
        </span>
        <span>
          <MessageCircle /> WhatsApp
        </span>
      </div>
    </>
  ),
  relocation: (
    <>
      <Banner icon={<MapPin />}>Relocation enquiry</Banner>
      <div className="v2-s-person">
        <UserRound />
        <span>
          <b>Karthik R.</b>
          <small>Tenant</small>
        </span>
      </div>
      <Line icon={<ArrowRightLeft />}>Relocating: from Madurai to Tenkasi</Line>
      <Line icon={<UserRound />}>Profession: IT professional</Line>
      <Line icon={<CalendarDays />}>Expected move date: 20 Jan</Line>
      <Line icon={<Users />}>Family: 3 members</Line>
    </>
  ),
  interest: (
    <>
      <Banner icon={<Users />}>Property interest report</Banner>
      <p className="v2-s-big">
        <Flame /> <b>15</b> interested in 5 days
      </p>
      <div className="v2-s-stats">
        <Stat icon={<Eye />} label="Views" value="87" />
        <Stat icon={<Bookmark />} label="Saves" value="23" />
        <Stat icon={<CalendarDays />} label="Visits" value="6" />
        <Stat icon={<Mail />} label="Enquiries" value="15" />
      </div>
    </>
  ),
  delay: (
    <>
      <Banner icon={<ChartColumn />}>Occupancy delay analysis</Banner>
      <div className="v2-s-warn">
        <b>Why your property is delayed</b>
        <small>No tenant in 30 days. Here&rsquo;s a smart analysis with reasons and suggestions.</small>
      </div>
      <div className="v2-s-split">
        <div>
          <p className="v2-s-cap is-red">Possible reasons</p>
          <small>Rent slightly above market</small>
          <small>Photos need improvement</small>
          <small>Tenant preference too narrow</small>
        </div>
        <ArrowRight />
        <div>
          <p className="v2-s-cap is-green">Our suggestions</p>
          <small>Reduce rent by ₹1,000</small>
          <small>Upload brighter photos</small>
          <small>Open to more tenant types</small>
        </div>
      </div>
      <p className="v2-s-tip">
        <Sparkles /> Reply faster to enquiries
      </p>
    </>
  ),
};
