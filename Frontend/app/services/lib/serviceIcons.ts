import { createElement } from "react";
import type { IconType } from "react-icons";
import {
  LuAnchor,
  LuAward,
  LuBuilding2,
  LuClipboardList,
  LuClock,
  LuGlobe,
  LuLandmark,
  LuLayoutGrid,
  LuLibrary,
  LuMountain,
  LuPaintbrush,
  LuPiggyBank,
  LuRepeat,
  LuSearch,
  LuSettings2,
  LuShieldCheck,
  LuSprout,
  LuStar,
  LuVolume2,
  LuWaves,
  LuWrench,
} from "react-icons/lu";
import type { ServiceIcon } from "@/store/servicesApi";

// The key saved in the admin panel -> the icon drawn on the website.
// Add a key here AND in SERVICE_ICONS (backend) together.
export const SERVICE_ICON_MAP: Record<ServiceIcon, IconType> = {
  landmark: LuLandmark,
  building: LuBuilding2,
  library: LuLibrary,
  anchor: LuAnchor,
  mountain: LuMountain,
  sprout: LuSprout,
  waves: LuWaves,
  "layout-grid": LuLayoutGrid,
  volume: LuVolume2,
  "piggy-bank": LuPiggyBank,
  paintbrush: LuPaintbrush,
  repeat: LuRepeat,
  search: LuSearch,
  "clipboard-list": LuClipboardList,
  award: LuAward,
  globe: LuGlobe,
  settings: LuSettings2,
  "shield-check": LuShieldCheck,
  clock: LuClock,
  wrench: LuWrench,
  star: LuStar,
};

// Draws the icon for a saved key (unknown keys fall back to a star)
export const ServiceIconGlyph = ({
  name,
  className,
}: {
  name?: string;
  className?: string;
}) =>
  createElement(SERVICE_ICON_MAP[name as ServiceIcon] ?? LuStar, {
    className,
    "aria-hidden": true,
  });
