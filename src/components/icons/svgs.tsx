import React, { FC, useId } from "react";

export type SvgProps = React.SVGProps<SVGSVGElement> & { color?: string };
export type BadgePlacement = "top_left" | "top_right" | "bottom_left" | "bottom_right";

export type BadgeControls = {
  placement?: BadgePlacement; // default: 'bottom_right'
  scale?: number; // 1 = same radius as main circle; default matches current 11.5/48
  fill?: string; // default: per-asset color
  stroke?: string; // default: '#F5F5FA'
  strokeWidth?: number; // default: 1
  tuck?: number; // fraction of badge radius to push out toward the corner (default 0)
};

const VB = 96 as const;
const MAIN = { cx: 48, cy: 48, r: 48 } as const;
const BADGE_BASE = { cx: 84, cy: 84, r: 11.5 } as const;
const DEFAULT_BADGE_SCALE = BADGE_BASE.r / MAIN.r; // ≈0.23958

const ZEPH_PATH_D =
  "M38 32H68L54.9 45.393H65.5L60.5 50.5048H49.9L41.7 58.8882H63L58 64H28L41.2 50.5048H30.5L35.5 45.393H46.2L54.3 37.1118H33L38 32Z";

const ZSD_DOLLAR_D =
  "M87.0796 83.2427C87.6332 83.3082 88.0946 83.425 88.4637 83.5932C88.842 83.7521 89.1419 83.9484 89.3633 84.182C89.594 84.4063 89.7555 84.6633 89.8478 84.953C89.9493 85.2427 90 85.5512 90 85.8783C90 86.2427 89.9308 86.5839 89.7924 86.9016C89.654 87.21 89.4418 87.4764 89.1557 87.7007C88.8697 87.925 88.5052 88.1026 88.0623 88.2334C87.6286 88.3642 87.1119 88.4297 86.5121 88.4297H85.4048L85.474 89.9998H83.3149L83.3841 88.4297H82.1107C81.0127 88.4297 80.1176 88.2661 79.4256 87.939C78.7336 87.6026 78.2584 87.1259 78 86.5091L79.9377 85.5418C80.1223 85.953 80.3945 86.2427 80.7543 86.411C81.1234 86.5792 81.5709 86.6633 82.0969 86.6633H86.4983C87.4394 86.6633 87.91 86.4016 87.91 85.8783C87.91 85.6259 87.8039 85.4437 87.5917 85.3315C87.3795 85.21 87.0657 85.1213 86.6505 85.0652L81.0865 84.6586C80.5606 84.6026 80.1176 84.4951 79.7578 84.3362C79.4072 84.1773 79.1211 83.9857 78.8997 83.7614C78.6874 83.5278 78.5352 83.2708 78.4429 82.9904C78.3506 82.71 78.3045 82.4203 78.3045 82.1213C78.3045 81.7568 78.3737 81.4203 78.5121 81.1119C78.6597 80.7941 78.8812 80.5231 79.1765 80.2988C79.481 80.0745 79.8593 79.9016 80.3114 79.7801C80.7728 79.6493 81.3172 79.5839 81.9446 79.5839H83.3702L83.301 77.9998H85.4602L85.391 79.5839H86.1661C87.1442 79.5839 87.9377 79.7194 88.5467 79.9904C89.1649 80.2614 89.6078 80.6493 89.8754 81.154L88.173 82.2054C87.9792 81.9156 87.7255 81.7007 87.4118 81.5605C87.098 81.4203 86.6782 81.3502 86.1522 81.3502H81.9308C81.4048 81.3502 81.0173 81.4156 80.7682 81.5465C80.519 81.668 80.3945 81.8502 80.3945 82.0932C80.3945 82.3082 80.4913 82.4764 80.6851 82.5979C80.8789 82.7194 81.2111 82.8175 81.6817 82.8923L87.0796 83.2427Z";

const ZRS_GLYPH_D =
  "M87.6744 89H90L87.8206 85.5896C88.5116 85.3198 89.0078 84.92 89.309 84.3902C89.619 83.8507 89.7741 83.2197 89.7741 82.4971V82.4827C89.7741 81.9721 89.6988 81.5048 89.5482 81.0809C89.4064 80.657 89.1761 80.2909 88.8571 79.9827C88.5382 79.6744 88.1262 79.4335 87.6213 79.2601C87.1163 79.0867 86.5094 79 85.8007 79H78V81.0087H80.0598H85.8007C86.4563 81.0087 86.9347 81.1291 87.2359 81.3699C87.546 81.6108 87.701 81.9817 87.701 82.4827V82.4971C87.701 83.0077 87.546 83.3834 87.2359 83.6243C86.9347 83.8651 86.4563 83.9855 85.8007 83.9855H80.0598H78V89H80.0598V85.9075H85.814L87.6744 89Z";

const ZYS_GLYPH_D = "M84 84.5607L87.816 81H91L85.2044 86.3179V89H82.7956V86.3179L77 81H80.1721L84 84.5607Z";

function badgeAnchor(placement: BadgePlacement, margin: number) {
  switch (placement) {
    case "top_left":
      return { cx: margin, cy: margin };
    case "top_right":
      return { cx: VB - margin, cy: margin };
    case "bottom_left":
      return { cx: margin, cy: VB - margin };
    case "bottom_right":
    default:
      return { cx: VB - margin, cy: VB - margin };
  }
}

const ZephMain: FC<{ clipId: string }> = ({ clipId }) => (
  <>
    <g clipPath={`url(#${clipId})`}>
      <path d={ZEPH_PATH_D} fill="#F5F5FA" />
    </g>
    <defs>
      <clipPath id={clipId}>
        <rect width="40" height="32" transform="translate(28 32)" fill="white" />
      </clipPath>
    </defs>
  </>
);

type AssetLogoBaseProps = SvgProps & {
  size?: number;
  badge?: BadgeControls;
  inverted?: boolean; // swap glyphs (Z ↔ asset)
  invertedColor?: boolean; // swap colors independently of glyph swap
  assetBadgeColor: string;
  assetGlyphD: string;
};

const PRIMARY_ASSET_REL_SCALE = 0.6; // size of asset glyph when used as main mark

const AssetLogoBase: FC<AssetLogoBaseProps> = ({
  color = "#282554",
  size = 96,
  badge,
  inverted = false,
  invertedColor = false,
  assetBadgeColor,
  assetGlyphD,
  ...svgProps
}) => {
  const idRaw = useId().replace(/:/g, "");
  const clipId = `zephClip_${idRaw}`;

  const placement = badge?.placement ?? "bottom_right";
  const badgeStroke = badge?.stroke ?? "#F5F5FA";
  const badgeStrokeWidth = badge?.strokeWidth ?? 1;
  const relScale = badge?.scale ?? DEFAULT_BADGE_SCALE;

  // Base fills (before any inversion behavior)
  const baseMainFill = color; // usually purple
  const baseBadgeFill = badge?.fill ?? assetBadgeColor; // e.g., ZSD green

  // Independent color swapping:
  // - If inverted=false and invertedColor=true → swap colors only
  // - If inverted=true and invertedColor=false → swap colors (default historical behavior)
  // - If inverted=true and invertedColor=true  → keep colors in place
  const colorSwap = inverted ? !invertedColor : invertedColor;

  let mainFill = baseMainFill;
  let badgeFill = baseBadgeFill;
  if (colorSwap) {
    [mainFill, badgeFill] = [badgeFill, mainFill];
  }

  // Badge sizing & placement
  const desiredBadgeR = Math.max(0, relScale) * MAIN.r;
  const kBadge = desiredBadgeR / BADGE_BASE.r || 0;
  const margin = desiredBadgeR + badgeStrokeWidth / 2;

  // How far to push the badge outward toward its corner (in badge radii)
  const tuck = Math.max(0, Math.min(1, badge?.tuck ?? 0.25));
  const offset = desiredBadgeR * tuck;

  // Corner base + directional push
  const baseCorner = {
    top_left: { cx: margin, cy: margin, sx: -1, sy: -1 },
    top_right: { cx: VB - margin, cy: margin, sx: +1, sy: -1 },
    bottom_left: { cx: margin, cy: VB - margin, sx: -1, sy: +1 },
    bottom_right: { cx: VB - margin, cy: VB - margin, sx: +1, sy: +1 },
  }[placement];

  const anchor = {
    cx: baseCorner.cx + baseCorner.sx * offset,
    cy: baseCorner.cy + baseCorner.sy * offset,
  };

  const txBadge = anchor.cx - BADGE_BASE.cx * kBadge;
  const tyBadge = anchor.cy - BADGE_BASE.cy * kBadge;

  // Main glyph (asset) transform when inverted
  const desiredPrimaryR = MAIN.r * PRIMARY_ASSET_REL_SCALE;
  const kPrimary = desiredPrimaryR / BADGE_BASE.r;
  const txPrimary = MAIN.cx - BADGE_BASE.cx * kPrimary;
  const tyPrimary = MAIN.cy - BADGE_BASE.cy * kPrimary;

  // Zeph-in-badge fit (slightly smaller than before to match other badges)
  const halfDiag = Math.hypot(20, 16); // rect 40x32 → half-diagonal
  const ZEPH_BADGE_INSET = 0.86; // reduce if you want it tighter (0.80–0.90 range)
  const kZephBadge = (desiredBadgeR * ZEPH_BADGE_INSET) / halfDiag;
  const txZephBadgeAbs = anchor.cx - 48 * kZephBadge; // 48 is Zeph glyph center
  const tyZephBadgeAbs = anchor.cy - 48 * kZephBadge;

  // Convert absolute Zeph-badge transform to the badge group's local space
  const innerTx = kBadge ? (txZephBadgeAbs - txBadge) / kBadge : 0;
  const innerTy = kBadge ? (tyZephBadgeAbs - tyBadge) / kBadge : 0;
  const innerK = kBadge ? kZephBadge / kBadge : 0;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${VB} ${VB}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...svgProps}
    >
      {/* Background */}
      <circle cx={MAIN.cx} cy={MAIN.cy} r={MAIN.r} fill={mainFill} />

      {/* Main mark */}
      {inverted ? (
        <g transform={`translate(${txPrimary} ${tyPrimary}) scale(${kPrimary})`}>
          <path d={assetGlyphD} fill="#F5F5FA" />
        </g>
      ) : (
        <ZephMain clipId={clipId} />
      )}

      {/* Badge */}
      <g transform={`translate(${txBadge} ${tyBadge}) scale(${kBadge})`}>
        <circle
          cx={BADGE_BASE.cx}
          cy={BADGE_BASE.cy}
          r={BADGE_BASE.r}
          fill={badgeFill}
          stroke={badgeStroke}
          strokeWidth={badgeStrokeWidth}
          vectorEffect="non-scaling-stroke"
        />
        {inverted ? (
          kBadge > 0 && (
            <g transform={`translate(${innerTx} ${innerTy}) scale(${innerK})`}>
              <path d={ZEPH_PATH_D} fill="#F5F5FA" />
            </g>
          )
        ) : (
          <path d={assetGlyphD} fill="#F5F5FA" />
        )}
      </g>
    </svg>
  );
};

export const ZephLogo: FC<SvgProps & { size?: number }> = ({ color = "#282554", size = 96, ...svgProps }) => {
  const idRaw = useId().replace(/:/g, "");
  const clipId = `zephClip_${idRaw}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${VB} ${VB}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...svgProps}
    >
      <circle cx={MAIN.cx} cy={MAIN.cy} r={MAIN.r} fill={color} />
      <ZephMain clipId={clipId} />
    </svg>
  );
};

// ZSD (green)
export const ZsdLogo: FC<
  SvgProps & { size?: number; badge?: BadgeControls; inverted?: boolean; invertedColor?: boolean }
> = ({ color = "#282554", size = 96, badge, inverted = false, invertedColor = false, ...svgProps }) => (
  <AssetLogoBase
    color={color}
    size={size}
    badge={badge}
    inverted={inverted}
    invertedColor={invertedColor}
    assetBadgeColor="#31BB81"
    assetGlyphD={ZSD_DOLLAR_D}
    {...svgProps}
  />
);

// ZRS (red)
export const ZrsLogo: FC<
  SvgProps & { size?: number; badge?: BadgeControls; inverted?: boolean; invertedColor?: boolean }
> = ({ color = "#282554", size = 96, badge, inverted = false, invertedColor = false, ...svgProps }) => (
  <AssetLogoBase
    color={color}
    size={size}
    badge={badge}
    inverted={inverted}
    invertedColor={invertedColor}
    assetBadgeColor="#EB4634"
    assetGlyphD={ZRS_GLYPH_D}
    {...svgProps}
  />
);

// ZYS (blue)
export const ZysLogo: FC<
  SvgProps & { size?: number; badge?: BadgeControls; inverted?: boolean; invertedColor?: boolean }
> = ({ color = "#282554", size = 96, badge, inverted = false, invertedColor = false, ...svgProps }) => (
  <AssetLogoBase
    color={color}
    size={size}
    badge={badge}
    inverted={inverted}
    invertedColor={invertedColor}
    assetBadgeColor="#349EEB"
    assetGlyphD={ZYS_GLYPH_D}
    {...svgProps}
  />
);

export const ScanIcon: FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 640 640"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    focusable="false"
  >
    <path
      fill="currentColor"
      d="M128 96C110.3 96 96 110.3 96 128L96 512C96 529.7 110.3 544 128 544C145.7 544 160 529.7 160 512L160 128C160 110.3 145.7 96 128 96zM216 96C202.7 96 192 106.7 192 120L192 520C192 533.3 202.7 544 216 544C229.3 544 240 533.3 240 520L240 120C240 106.7 229.3 96 216 96zM288 128L288 512C288 529.7 302.3 544 320 544C337.7 544 352 529.7 352 512L352 128C352 110.3 337.7 96 320 96C302.3 96 288 110.3 288 128zM496 120L496 520C496 533.3 506.7 544 520 544C533.3 544 544 533.3 544 520L544 120C544 106.7 533.3 96 520 96C506.7 96 496 106.7 496 120zM400 120L400 520C400 533.3 410.7 544 424 544C437.3 544 448 533.3 448 520L448 120C448 106.7 437.3 96 424 96C410.7 96 400 106.7 400 120z"
    />
  </svg>
);

export const RefreshIcon: FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 640 640"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    focusable="false"
  >
    <path
      fill="currentColor"
      d="M544.1 256L552 256C565.3 256 576 245.3 576 232L576 88C576 78.3 570.2 69.5 561.2 65.8C552.2 62.1 541.9 64.2 535 71L483.3 122.8C439 86.1 382 64 320 64C191 64 84.3 159.4 66.6 283.5C64.1 301 76.2 317.2 93.7 319.7C111.2 322.2 127.4 310 129.9 292.6C143.2 199.5 223.3 128 320 128C364.4 128 405.2 143 437.7 168.3L391 215C384.1 221.9 382.1 232.2 385.8 241.2C389.5 250.2 398.3 256 408 256L544.1 256zM573.5 356.5C576 339 563.8 322.8 546.4 320.3C529 317.8 512.7 330 510.2 347.4C496.9 440.4 416.8 511.9 320.1 511.9C275.7 511.9 234.9 496.9 202.4 471.6L249 425C255.9 418.1 257.9 407.8 254.2 398.8C250.5 389.8 241.7 384 232 384L88 384C74.7 384 64 394.7 64 408L64 552C64 561.7 69.8 570.5 78.8 574.2C87.8 577.9 98.1 575.8 105 569L156.8 517.2C201 553.9 258 576 320 576C449 576 555.7 480.6 573.4 356.5z"
    />
  </svg>
);

export const CopyIcon: FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 640 640"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    focusable="false"
  >
    <path
      fill="currentColor"
      d="M288 64C252.7 64 224 92.7 224 128L224 384C224 419.3 252.7 448 288 448L480 448C515.3 448 544 419.3 544 384L544 183.4C544 166 536.9 149.3 524.3 137.2L466.6 81.8C454.7 70.4 438.8 64 422.3 64L288 64zM160 192C124.7 192 96 220.7 96 256L96 512C96 547.3 124.7 576 160 576L352 576C387.3 576 416 547.3 416 512L416 496L352 496L352 512L160 512L160 256L176 256L176 192L160 192z"
    />
  </svg>
);

export const SettingsIcon: FC<{ size?: number }> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 640 640"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    focusable="false"
  >
    <path
      fill="currentColor"
      d="M259.1 73.5C262.1 58.7 275.2 48 290.4 48L350.2 48C365.4 48 378.5 58.7 381.5 73.5L396 143.5C410.1 149.5 423.3 157.2 435.3 166.3L503.1 143.8C517.5 139 533.3 145 540.9 158.2L570.8 210C578.4 223.2 575.7 239.8 564.3 249.9L511 297.3C511.9 304.7 512.3 312.3 512.3 320C512.3 327.7 511.8 335.3 511 342.7L564.4 390.2C575.8 400.3 578.4 417 570.9 430.1L541 481.9C533.4 495 517.6 501.1 503.2 496.3L435.4 473.8C423.3 482.9 410.1 490.5 396.1 496.6L381.7 566.5C378.6 581.4 365.5 592 350.4 592L290.6 592C275.4 592 262.3 581.3 259.3 566.5L244.9 496.6C230.8 490.6 217.7 482.9 205.6 473.8L137.5 496.3C123.1 501.1 107.3 495.1 99.7 481.9L69.8 430.1C62.2 416.9 64.9 400.3 76.3 390.2L129.7 342.7C128.8 335.3 128.4 327.7 128.4 320C128.4 312.3 128.9 304.7 129.7 297.3L76.3 249.8C64.9 239.7 62.3 223 69.8 209.9L99.7 158.1C107.3 144.9 123.1 138.9 137.5 143.7L205.3 166.2C217.4 157.1 230.6 149.5 244.6 143.4L259.1 73.5zM320.3 400C364.5 399.8 400.2 363.9 400 319.7C399.8 275.5 363.9 239.8 319.7 240C275.5 240.2 239.8 276.1 240 320.3C240.2 364.5 276.1 400.2 320.3 400z"
    />
  </svg>
);
