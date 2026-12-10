"use client";

import React, { useState, useEffect } from "react";
import useEmblaCarousel from "embla-carousel-react";
import Autoplay from "embla-carousel-autoplay";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AnnouncementBar() {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, watchDrag: false }, [
    Autoplay({ delay: 4000, stopOnInteraction: false }),
  ]);
  const [data, setData] = useState({ enabled: false, announcements: [] });
  const [loading, setLoading] = useState(true);

  const pathname = usePathname();

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const res = await fetch("/api/admin/announcements");
        const result = await res.json();
        if (result.success && result.data) {
          setData({
            enabled: result.data.enabled,
            announcements: result.data.config_json?.announcements || [],
          });
        }
      } catch (err) {
        console.error("Failed to load announcements", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnnouncements();
  }, []);

  if (loading || !data.enabled || data.announcements.length === 0) return null;
  if (pathname?.startsWith("/admin")) return null;

  return (
    <div className="announcement-bar">
      {data.announcements.length > 1 && (
        <button
          type="button"
          onClick={() => emblaApi && emblaApi.scrollPrev()}
          aria-label="Previous announcement"
          className="ann-arrow ann-prev"
        >
          &#8249;
        </button>
      )}
      <div className="embla" ref={emblaRef}>
        <div className="embla__container">
          {data.announcements.map((ann, idx) => (
            <div className="embla__slide" key={idx}>
              {ann.link ? (
                <Link href={ann.link} className="announcement-text announcement-link">
                  {ann.text}
                </Link>
              ) : (
                <span className="announcement-text">{ann.text}</span>
              )}
            </div>
          ))}
        </div>
      </div>
      {data.announcements.length > 1 && (
        <button
          type="button"
          onClick={() => emblaApi && emblaApi.scrollNext()}
          aria-label="Next announcement"
          className="ann-arrow ann-next"
        >
          &#8250;
        </button>
      )}

      <style jsx>{`
        .announcement-bar {
          background-color: #2A1F1A;
          color: #F7F1E8;
          padding: 7px 40px;
          text-align: center;
          font-size: 0.8rem;
          font-weight: 500;
          letter-spacing: 0.4px;
          z-index: 100;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .ann-arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          background: transparent;
          border: none;
          color: #ffffff;
          font-size: 1.25rem;
          line-height: 1;
          cursor: pointer;
          padding: 2px 8px;
          opacity: 0.85;
          transition: opacity 0.2s;
        }
        .ann-arrow:hover {
          opacity: 1;
        }
        .ann-prev { left: 10px; }
        .ann-next { right: 10px; }
        .embla {
          overflow: hidden;
          max-width: 820px;
          width: 100%;
          margin: 0 auto;
        }
        .embla__container {
          display: flex;
        }
        .embla__slide {
          flex: 0 0 100%;
          min-width: 0;
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .announcement-text {
          color: #ffffff;
          text-decoration: none;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          transition: opacity 0.2s;
        }
        .announcement-link {
          text-decoration: underline;
          text-underline-offset: 3px;
        }
        .announcement-text:hover {
          opacity: 0.85;
        }
        @media (max-width: 768px) {
          .announcement-bar {
            font-size: 0.72rem;
            padding: 7px 32px;
          }
        }
      `}</style>
    </div>
  );
}
