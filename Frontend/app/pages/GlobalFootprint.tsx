/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useGetGlobalFootprintQuery } from "@/store/globalFootprintApi";
import type { Localized } from "@/store/bannerApi";
import { useLang } from "@/store/useLang";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  geoDistance,
  geoGraticule10,
  geoInterpolate,
  geoOrthographic,
  geoPath,
} from "d3-geo";
import { feature, mesh } from "topojson-client";
import worldData from "world-atlas/countries-110m.json";
import {
  BsArrowRight,
  BsBank2,
  BsGeoAltFill,
  BsTelephone,
} from "react-icons/bs";

type Market = {
  id: string;
  country: string;
  note: string; // short line in the list
  city: string;
  role: string;
  address: string;
  image: string;
  about: string;
  location: [number, number]; // [lat, lng]
  Icon: React.ElementType;
};

/* ---------- map data (computed once) ---------- */
const topo = worldData as any;
const land = feature(topo, topo.objects.land) as any;
const borders = mesh(topo, topo.objects.countries, (a: any, b: any) => a !== b);
const graticule = geoGraticule10();

const SIZE = 1000; // internal canvas resolution
const RADIUS = 470; // globe radius inside the canvas
const ROT_LIMIT = 70; // max vertical tilt in degrees
const SPIN = 0.15; // degrees per frame (~60fps)

// rotation that puts a [lat, lng] in the centre of the globe
const centerOn = ([lat, lng]: [number, number]) => ({
  x: -lng,
  y: Math.max(-ROT_LIMIT, Math.min(ROT_LIMIT, -lat)),
});

/* Draggable, auto-rotating globe */
const Globe = ({ active, markets }: { active: number; markets: Market[] }) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const markerRefs = useRef<(HTMLDivElement | null)[]>([]);

  const state = useRef({
    rot: centerOn(markets[active].location),
    vel: { x: 0, y: 0 },
    target: null as { x: number; y: number } | null,
    dragging: false,
    lastX: 0,
    lastY: 0,
    lastMove: 0,
    idleUntil: 0,
  });

  // fly to a market when it is picked from the list
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const s = state.current;
    s.target = centerOn(markets[active].location);
    s.vel = { x: 0, y: 0 };
  }, [active, markets]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const spin = reduceMotion ? 0.01 : SPIN;

    const projection = geoOrthographic()
      .scale(RADIUS)
      .translate([SIZE / 2, SIZE / 2])
      .clipAngle(90)
      .precision(0.5);
    const path = geoPath(projection, ctx);

    // great-circle arcs from the first market (HQ) to every other market
    const arcs = markets.slice(1).map((m) => {
      const interp = geoInterpolate(
        [markets[0].location[1], markets[0].location[0]],
        [m.location[1], m.location[0]],
      );
      return {
        type: "LineString" as const,
        coordinates: Array.from({ length: 65 }, (_, i) => interp(i / 64)),
      };
    });

    let visible = true;
    const observer = new IntersectionObserver(
      ([entry]) => (visible = entry.isIntersecting),
    );
    observer.observe(canvas);

    const draw = () => {
      const { rot } = state.current;
      projection.rotate([rot.x, rot.y, 0]);
      ctx.clearRect(0, 0, SIZE, SIZE);

      // ocean
      const ocean = ctx.createLinearGradient(0, 0, 0, SIZE);
      ocean.addColorStop(0, "#c7d2f5");
      ocean.addColorStop(1, "#aeb9dd");
      ctx.beginPath();
      path({ type: "Sphere" } as any);
      ctx.fillStyle = ocean;
      ctx.fill();

      // graticule
      ctx.beginPath();
      path(graticule);
      ctx.strokeStyle = "rgba(10,31,92,0.10)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // land
      const landFill = ctx.createLinearGradient(0, 0, 0, SIZE);
      landFill.addColorStop(0, "#8394d6");
      landFill.addColorStop(1, "#7283c4");
      ctx.beginPath();
      path(land);
      ctx.fillStyle = landFill;
      ctx.fill();

      // country borders
      ctx.beginPath();
      path(borders);
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      ctx.lineWidth = 1;
      ctx.stroke();

      // arcs
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = "#f5b50a";
      ctx.lineWidth = 3;
      arcs.forEach((arc) => {
        ctx.beginPath();
        path(arc);
        ctx.stroke();
      });
      ctx.setLineDash([]);

      // soft shading toward the edge for depth
      ctx.save();
      ctx.beginPath();
      path({ type: "Sphere" } as any);
      ctx.clip();
      const shade = ctx.createRadialGradient(
        SIZE * 0.42,
        SIZE * 0.38,
        RADIUS * 0.3,
        SIZE / 2,
        SIZE / 2,
        RADIUS,
      );
      shade.addColorStop(0, "rgba(255,255,255,0.12)");
      shade.addColorStop(1, "rgba(10,31,92,0.22)");
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, SIZE, SIZE);
      ctx.restore();

      // position the HTML markers
      const center: [number, number] = [-rot.x, -rot.y];
      markets.forEach((m, i) => {
        const el = markerRefs.current[i];
        if (!el) return;
        const lngLat: [number, number] = [m.location[1], m.location[0]];
        const p = projection(lngLat);
        const front = geoDistance(lngLat, center) < 1.45;
        if (!p || !front) {
          el.style.opacity = "0";
          return;
        }
        el.style.opacity = "1";
        el.style.left = `${(p[0] / SIZE) * 100}%`;
        el.style.top = `${(p[1] / SIZE) * 100}%`;
      });
    };

    let raf = 0;
    const tick = (now: number) => {
      const s = state.current;

      if (visible) {
        if (s.target) {
          // smooth fly-to (shortest way round)
          const dx = ((s.target.x - s.rot.x + 540) % 360) - 180;
          const dy = s.target.y - s.rot.y;
          s.rot.x += dx * 0.08;
          s.rot.y += dy * 0.08;
          if (Math.abs(dx) < 0.1 && Math.abs(dy) < 0.1) {
            s.target = null;
            s.idleUntil = now + 2500;
          }
        } else if (!s.dragging) {
          if (Math.abs(s.vel.x) > 0.01 || Math.abs(s.vel.y) > 0.01) {
            // inertia after a drag
            s.rot.x += s.vel.x;
            s.rot.y += s.vel.y;
            s.vel.x *= 0.94;
            s.vel.y *= 0.94;
            s.idleUntil = now + 2500;
          } else if (now > s.idleUntil) {
            s.rot.x += spin;
          }
        }
        s.rot.y = Math.max(-ROT_LIMIT, Math.min(ROT_LIMIT, s.rot.y));
        draw();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [markets]);

  /* ---------- drag to rotate ---------- */
  const degPerPx = () => {
    const w = wrapRef.current?.getBoundingClientRect().width || 560;
    return 57.2958 / ((RADIUS / SIZE) * w); // surface follows the cursor
  };

  const onPointerDown = (e: React.PointerEvent) => {
    const s = state.current;
    s.dragging = true;
    s.target = null;
    s.vel = { x: 0, y: 0 };
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.lastMove = performance.now();
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const s = state.current;
    if (!s.dragging) return;
    const k = degPerPx();
    const dx = (e.clientX - s.lastX) * k;
    const dy = (e.clientY - s.lastY) * k;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.lastMove = performance.now();
    s.rot.x += dx;
    s.rot.y = Math.max(-ROT_LIMIT, Math.min(ROT_LIMIT, s.rot.y - dy));
    s.vel = { x: dx, y: -dy };
  };

  const endDrag = (e: React.PointerEvent) => {
    const s = state.current;
    if (!s.dragging) return;
    s.dragging = false;
    // held still before release: no inertia
    if (performance.now() - s.lastMove > 80) s.vel = { x: 0, y: 0 };
    s.idleUntil = performance.now() + 2500;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const s = state.current;
    const step = 8;
    if (e.key === "ArrowLeft") s.rot.x -= step;
    else if (e.key === "ArrowRight") s.rot.x += step;
    else if (e.key === "ArrowUp") s.rot.y = Math.min(ROT_LIMIT, s.rot.y + step);
    else if (e.key === "ArrowDown")
      s.rot.y = Math.max(-ROT_LIMIT, s.rot.y - step);
    else return;
    e.preventDefault();
    s.target = null;
    s.idleUntil = performance.now() + 2500;
  };

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label="Interactive globe. Drag or use the arrow keys to rotate."
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onKeyDown={onKeyDown}
      className="relative mx-auto aspect-square w-full max-w-140 cursor-grab touch-pan-y select-none outline-none focus-visible:ring-2 focus-visible:ring-blue-500 active:cursor-grabbing"
    >
      {/* soft halo behind the globe */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[10%] rounded-full bg-blue-300/40 blur-3xl"
      />
      <canvas
        ref={canvasRef}
        width={SIZE}
        height={SIZE}
        aria-hidden="true"
        className="absolute inset-0 h-full w-full"
      />

      {/* markers + labels (positioned every frame by the draw loop) */}
      {markets.map((m, i) => {
        const on = i === active;
        return (
          <div
            key={m.id}
            ref={(el) => {
              markerRefs.current[i] = el;
            }}
            aria-hidden="true"
            className="pointer-events-none absolute opacity-0"
            style={{ left: "50%", top: "50%" }}
          >
            <span className="absolute left-0 top-0 block h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-400 shadow-md ring-[3px] ring-white" />
            <span
              className={`absolute left-3 top-0 -translate-y-1/2 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-bold shadow-md ${
                on ? "bg-[#0a1f5c] text-white" : "bg-white text-slate-900"
              }`}
            >
              {m.country}
            </span>
          </div>
        );
      })}
    </div>
  );
};

const GlobalFootprint = () => {
  const lang = useLang();
  const { data, isLoading, isError } = useGetGlobalFootprintQuery();
  const markets = useMemo<Market[]>(() => {
    const tr = (value?: Localized) =>
      value?.[lang] || value?.en || value?.ar || "";
    return (data ?? []).map((office) => ({
      id: office._id,
      country: tr(office.country),
      note: tr(office.officeType),
      city: tr(office.city),
      role: tr(office.officeName),
      address: tr(office.address),
      image: office.image?.url || "",
      about: tr(office.description),
      location: [office.latitude, office.longitude],
      Icon: BsBank2,
    }));
  }, [data, lang]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const active = Math.max(
    0,
    markets.findIndex((office) => office.id === activeId),
  );
  const m = markets[active];
  if (!m) {
    return (
      <section className="mx-auto max-w-screen-2xl px-4 py-12">
        <p
          role={isError ? "alert" : "status"}
          className="py-6 text-center text-sm text-slate-500"
        >
          {isLoading
            ? lang === "ar"
              ? "جارٍ التحميل…"
              : "Loading locations…"
            : isError
              ? lang === "ar"
                ? "تعذر تحميل المحتوى."
                : "Unable to load locations."
              : lang === "ar"
                ? "لا توجد بيانات متاحة."
                : "No office locations available."}
        </p>
      </section>
    );
  }
  const directionsHref = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    m.address || m.location.join(","),
  )}`;

  return (
    <section className="w-full bg-white px-4 py-12 sm:px-6 sm:py-16 lg:px-10">
      <div className="mx-auto grid max-w-screen-2xl items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-6">
        {/* Left: intro + market list */}
        <div>
          <p className="flex items-center gap-3 text-xs font-semibold text-slate-800 sm:text-sm">
            <span className="h-0.5 w-8 rounded-full bg-red-400" />
            Global Footprint
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0a1f5c] sm:text-3xl">
            {lang === "ar" ? "تعرّف على مواقعنا" : "Find Our Offices"}
          </h2>

          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
            {lang === "ar"
              ? "استكشف مواقعنا وتفاصيل مكاتبنا."
              : "Explore our locations and office details."}
          </p>

          <ul className="mt-8 space-y-2">
            {markets.map(({ id, country, note, Icon }, i) => {
              const on = i === active;
              return (
                <li key={id}>
                  <button
                    type="button"
                    onClick={() => setActiveId(id)}
                    aria-pressed={on}
                    className={`flex w-full items-center gap-3 rounded-2xl p-2.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      on
                        ? "bg-white shadow-sm ring-1 ring-slate-900/5"
                        : "hover:bg-white/70"
                    }`}
                  >
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors ${
                        on
                          ? "bg-slate-800 text-white"
                          : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-slate-900">
                        {country}
                      </span>
                      <span className="block text-xs text-slate-500">
                        {note}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3 pr-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <BsTelephone className="h-4 w-4" />
            </span>
            <p className="flex-1 text-xs leading-snug text-slate-500">
              <span className="block font-semibold text-slate-900">
                Can&apos;t find a location?
              </span>
              We may still be able to help.
            </p>
            <Link
              href="/contact"
              className="group inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0a1f5c] outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              Contact us
              <BsArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Middle: draggable globe */}
        <Globe active={active} markets={markets} />

        {/* Right: selected market details */}
        <aside className="mx-auto w-full max-w-md rounded-3xl border border-slate-100 bg-white p-5 shadow-[0_20px_50px_-20px_rgba(10,31,92,0.3)] lg:max-w-none">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-800 text-white">
              <m.Icon className="h-4 w-4" />
            </span>
            <h3 className="text-lg font-bold text-[#0a1f5c]">{m.country}</h3>
          </div>

          <div className="mt-4 flex items-start gap-3">
            <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-red-100 text-red-600">
              <BsGeoAltFill className="h-3.5 w-3.5" />
            </span>
            <p className="text-sm font-semibold leading-tight text-slate-900">
              {m.city}
              <span className="block text-xs font-normal text-slate-500">
                {m.role}
              </span>
            </p>
          </div>

          {m.image && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={m.image}
              alt={`${m.country} office`}
              loading="lazy"
              className="mt-4 aspect-video w-full rounded-xl object-cover"
            />
          )}

          <address className="mt-3 text-sm not-italic leading-relaxed text-slate-600">
            {m.address}
          </address>

          <p className="mt-3 text-sm leading-relaxed text-slate-500">
            {m.about}
          </p>

          <Link
            href={directionsHref}
            target="_blank"
            rel="noopener noreferrer"
            className="group mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#0a1f5c] outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Get directions
            <BsArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </Link>
        </aside>
      </div>
    </section>
  );
};

export default GlobalFootprint;
