"use client"

import { useId, type CSSProperties } from "react"

const artWidth = 1672
const artHeight = 941

// Coordinates in the shared painting. Each matte continues below its crest to overlap
// the farther plate; the river and both its banks stay inside a single matte.
const scenePlanes = [
  { name: "sky", rate: .52 },
  {
    name: "ridge", rate: .385,
    outline: "M0 197 C31 217 57 181 87 202 C127 202 140 236 175 247 C218 273 250 279 285 275 C343 270 373 325 421 344 C479 361 552 369 599 363 C638 355 660 348 704 369 C745 385 768 380 807 406 C854 435 892 432 930 443 C967 454 1003 437 1046 424 C1110 415 1158 400 1193 373 C1235 356 1288 319 1346 322 C1405 305 1440 320 1493 289 C1551 252 1598 247 1672 231 L1672 941 H0 Z",
  },
  {
    name: "valley", rate: .218,
    outline: "M0 278 C54 285 102 300 168 313 C229 325 296 346 350 369 C413 393 483 401 534 428 C583 451 622 468 675 488 C730 513 779 533 828 544 C880 552 920 551 973 554 C1028 558 1079 556 1128 543 C1168 535 1191 520 1235 520 C1304 510 1370 488 1428 465 C1490 443 1543 438 1604 417 C1628 412 1649 406 1672 401 L1672 941 H0 Z",
  },
  {
    name: "meadow", rate: .055,
    outline: "M0 423 C74 430 103 456 154 448 C220 440 248 464 287 478 C332 496 367 504 404 500 C437 503 462 484 489 494 C525 505 544 548 577 550 C619 545 650 575 677 606 C703 638 730 641 769 660 C821 687 859 707 897 740 C937 772 972 796 1019 800 C1051 797 1082 791 1106 784 C1136 778 1169 786 1203 791 C1245 793 1278 761 1316 753 C1360 744 1420 716 1471 700 C1540 670 1611 641 1672 637 L1672 941 H0 Z",
  },
] as const

export function BloomRelief({ valley, foreground }: { valley: string; foreground: string }) {
  const prefix = `bloom-relief-${useId().replace(/[^a-z0-9_-]/gi, "")}`
  return (
    <div className="bloom-relief">
      <svg className="bloom-relief-mattes" width="0" height="0" focusable="false" aria-hidden="true">
        <defs>
          {scenePlanes.map(plane => "outline" in plane &&
            <clipPath key={plane.name} id={`${prefix}-${plane.name}`} clipPathUnits="objectBoundingBox">
              <path transform={`scale(${1 / artWidth} ${1 / artHeight})`} d={plane.outline} />
            </clipPath>
          )}
        </defs>
      </svg>
      <div className="bloom-relief-registration">
        {scenePlanes.map(plane => {
          const isSky = plane.name === "sky"
          return (
            <div key={plane.name} className="bloom-relief-plane" data-bloom-plane={plane.name}
              style={{ "--bloom-plane-rate": plane.rate } as CSSProperties}>
              <img src={valley} alt="" width={artWidth} height={artHeight} draggable={false}
                decoding="async" fetchPriority={isSky ? "high" : "auto"}
                style={isSky ? undefined : { clipPath: `url(#${prefix}-${plane.name})` }} />
            </div>
          )
        })}
      </div>
      <div className="bloom-continuity-plane bloom-continuity-close bloom-relief-close" data-bloom-plane="close">
        <img src={foreground} alt="" width={artWidth} height={artHeight} draggable={false} decoding="async" />
      </div>
    </div>
  )
}
