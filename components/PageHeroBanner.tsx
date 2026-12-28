import React from "react";
import {
  AzureMarkIcon,
  AwardIcon,
  BookOpenIcon,
  BriefcaseIcon,
  CompassIcon,
  CpuIcon,
  LaptopCodeIcon,
  LayersIcon,
  NetworkIcon,
  ServerStackIcon,
  ShieldLockIcon,
  SparkIcon,
  TargetIcon,
  TrendUpIcon,
  UsersIcon,
} from "./Icons";
import Scene3DStage from "./Scene3DStage";

export type BannerTheme = "azure" | "about" | "courses" | "roadmap" | "careers";

type PageHeroBannerProps = {
  eyebrow: string;
  title: React.ReactNode;
  subtitle?: string;
  theme?: BannerTheme;
  centerBadge?: string;
  actions?: React.ReactNode;
  children?: React.ReactNode;
};

function BannerOrbitIcons({ theme }: { theme: BannerTheme }) {
  if (theme === "about") {
    return (
      <>
        <div className="orbit-icon orbit-tl"><BookOpenIcon size={28} strokeWidth={1.85} /></div>
        <div className="orbit-icon orbit-tr"><AwardIcon size={28} strokeWidth={1.85} /></div>
        <div className="orbit-icon orbit-br"><UsersIcon size={28} strokeWidth={1.85} /></div>
      </>
    );
  }
  if (theme === "courses") {
    return (
      <>
        <div className="orbit-icon orbit-tl"><LaptopCodeIcon size={28} strokeWidth={1.85} /></div>
        <div className="orbit-icon orbit-tr"><LayersIcon size={28} strokeWidth={1.85} /></div>
        <div className="orbit-icon orbit-br"><CpuIcon size={28} strokeWidth={1.85} /></div>
      </>
    );
  }
  if (theme === "roadmap") {
    return (
      <>
        <div className="orbit-icon orbit-tl"><CompassIcon size={28} strokeWidth={1.85} /></div>
        <div className="orbit-icon orbit-tr"><NetworkIcon size={28} strokeWidth={1.85} /></div>
        <div className="orbit-icon orbit-br"><TargetIcon size={28} strokeWidth={1.85} /></div>
      </>
    );
  }
  if (theme === "careers") {
    return (
      <>
        <div className="orbit-icon orbit-tl"><BriefcaseIcon size={28} strokeWidth={1.85} /></div>
        <div className="orbit-icon orbit-tr"><TrendUpIcon size={28} strokeWidth={1.85} /></div>
        <div className="orbit-icon orbit-br"><SparkIcon size={28} strokeWidth={1.85} /></div>
      </>
    );
  }
  return (
    <>
      <div className="orbit-icon orbit-tl"><LaptopCodeIcon size={28} strokeWidth={1.85} /></div>
      <div className="orbit-icon orbit-tr"><ServerStackIcon size={28} strokeWidth={1.85} /></div>
      <div className="orbit-icon orbit-br"><ShieldLockIcon size={28} strokeWidth={1.85} /></div>
    </>
  );
}

export default function PageHeroBanner({
  eyebrow,
  title,
  subtitle,
  theme = "azure",
  centerBadge,
  actions,
  children,
}: PageHeroBannerProps) {
  return (
    <section className="brand-banner">
      <div className="brand-banner-wave-red" aria-hidden="true" />
      <div className="brand-banner-wave-gold" aria-hidden="true" />

      <div className="container brand-banner-grid">
        <div className="brand-banner-copy">
          <span className="brand-eyebrow">{eyebrow}</span>
          <h1 className="brand-banner-title">{title}</h1>
          {subtitle ? <p className="brand-banner-subtitle">{subtitle}</p> : null}
          {actions ? <div className="brand-banner-actions">{actions}</div> : null}
          {children}
        </div>

        <Scene3DStage variant="banner">
          <div className="gyro-ring gyro-ring-a" />
          <div className="gyro-ring gyro-ring-b" />
          <div className="gyro-sat sat-one"><span /></div>
          <div className="gyro-sat sat-two"><span /></div>

          <svg className="orbit-ring-svg" viewBox="0 0 320 260" fill="none">
            <ellipse
              cx="162"
              cy="134"
              rx="116"
              ry="104"
              stroke="rgba(255,255,255,0.62)"
              strokeWidth="1.6"
              strokeDasharray="4 6"
            />
          </svg>
          <span className="orbit-dot dot-one" />
          <span className="orbit-dot dot-two" />
          <span className="orbit-dot dot-three" />

          <BannerOrbitIcons theme={theme} />

          <div className="cloud-emblem">
            <svg viewBox="0 0 220 140" className="cloud-emblem-svg cloud-depth-back" fill="none">
              <path
                d="M54 128h116c23.2 0 42-17.8 42-39.8 0-19.6-14.9-35.8-34.5-39.1C172.3 22.8 148.5 4 120 4 93.8 4 71.7 20.4 63.7 43.3 60.6 42.6 57.3 42.2 54 42.2 28.6 42.2 8 61.5 8 85.1S28.6 128 54 128Z"
                fill="rgba(255, 225, 230, 0.72)"
              />
            </svg>
            <svg viewBox="0 0 220 140" className="cloud-emblem-svg cloud-depth-front" fill="none">
              <path
                d="M54 128h116c23.2 0 42-17.8 42-39.8 0-19.6-14.9-35.8-34.5-39.1C172.3 22.8 148.5 4 120 4 93.8 4 71.7 20.4 63.7 43.3 60.6 42.6 57.3 42.2 54 42.2 28.6 42.2 8 61.5 8 85.1S28.6 128 54 128Z"
                fill="#FFFFFF"
              />
            </svg>
            <div className="cloud-emblem-mark">
              {centerBadge ? (
                <span className="cloud-emblem-text">{centerBadge}</span>
              ) : (
                <AzureMarkIcon size={72} />
              )}
            </div>
          </div>
        </Scene3DStage>
      </div>
    </section>
  );
}
