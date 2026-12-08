"use client"

import { useEffect, useId, useRef, useState, type CSSProperties } from "react"
import { plainTerraceMeadow, plateDefaults } from "@/floral-edition"

const width = 1672
const height = 941

// Each plate has independent travel. Paths preserve the old registration for custom valley art.
const terrain = [
  { name: "paper-sky", speed: .90, rise: 0 },
  {
    name: "ice-ridges", speed: .78, rise: 5,
    path: "M0 152 C35 172 63 139 103 168 C143 177 154 207 180 230 C198 259 224 267 255 269 C293 258 311 266 337 254 C382 260 409 288 449 288 C487 307 519 328 548 341 C573 339 594 324 615 320 C650 324 666 333 687 331 C736 344 768 382 798 383 C810 380 824 378 844 389 C883 394 915 414 934 413 C964 416 983 423 1005 424 C1027 423 1053 390 1090 377 C1132 355 1155 372 1192 341 C1216 320 1245 306 1269 314 C1290 320 1321 324 1347 311 C1390 288 1433 264 1474 236 C1537 190 1584 179 1620 189 C1640 196 1658 179 1672 178 V941 H0 Z",
  },
  {
    name: "blue-shoulders", speed: .61, rise: 14,
    path: "M0 222 C65 217 134 230 184 264 C222 284 252 297 281 323 C312 344 343 338 371 355 C401 360 421 376 454 375 C482 371 528 411 566 431 C607 448 653 435 692 432 C728 433 759 457 796 454 C837 445 865 446 903 460 C949 471 981 460 1017 453 C1055 437 1091 427 1128 434 C1167 426 1189 401 1218 397 C1266 391 1289 358 1324 331 C1355 303 1390 287 1429 285 C1461 267 1477 223 1516 215 C1543 190 1572 183 1606 188 C1636 196 1651 187 1672 182 V941 H0 Z",
  },
  {
    name: "river-valley", speed: .394, rise: 22,
    path: "M0 276 C76 280 145 304 212 322 C269 338 304 356 346 362 C437 387 454 393 495 415 C534 430 561 426 598 442 C650 462 685 473 728 480 C762 486 797 494 819 502 C841 506 867 507 894 509 C934 515 964 522 995 527 C1042 526 1073 514 1111 501 C1150 495 1188 471 1219 469 C1267 461 1296 446 1329 440 C1373 427 1397 413 1445 400 C1488 383 1520 381 1560 369 C1608 354 1648 345 1672 338 V941 H0 Z",
  },
  {
    name: "flower-terraces", speed: .244, rise: 30,
    path: "M0 350 C55 354 115 369 181 391 C230 402 253 417 304 435 C356 445 390 469 435 481 C475 492 511 526 551 552 C589 577 629 584 676 614 C720 632 750 661 797 684 C847 702 890 726 931 746 C978 766 1051 748 1104 751 C1164 747 1218 730 1267 714 C1310 694 1340 674 1384 647 C1426 625 1469 612 1508 595 C1555 581 1621 574 1672 547 V941 H0 Z",
  },
] as const

type TerraceArt = {
  valley: string; flock: string; meadow: string; narrowMeadow?: string; flowers: string; edge: string; observer?: string
  canopy: string; sill: string
}

function MeadowPlate({ wide, narrow }: { wide: string; narrow?: string }) {
  const [fallback, setFallback] = useState(false)
  const imageRef = useRef<HTMLImageElement>(null)
  const canFallback = !fallback && (!!narrow || wide !== plainTerraceMeadow)

  useEffect(() => {
    // A cached/failed SSR request can settle before React attaches onError.
    const img = imageRef.current
    if (canFallback && img?.complete && img.currentSrc && !img.naturalWidth) setFallback(true)
  }, [canFallback])

  return (
    <picture>
      {!fallback && narrow && <source srcSet={narrow} media="(max-width: 719px), (max-aspect-ratio: 7/8)" />}
      <img ref={imageRef} src={fallback ? plainTerraceMeadow : wide} alt="" width={width} height={height} decoding="async"
        draggable={false} onError={canFallback ? () => setFallback(true) : undefined} />
    </picture>
  )
}

export function BloomTerraces({ valley, flock, meadow, narrowMeadow, flowers, edge, observer, canopy, sill }: TerraceArt) {
  const prefix = `bloom-terrace-${useId().replace(/[^a-z0-9_-]/gi, "")}`
  const colorfields = valley === plateDefaults.terraceValley
  return (
    <div className="bloom-terraces">
      {!colorfields && <svg className="bloom-terrace-mattes" width="0" height="0" aria-hidden="true" focusable="false">
        <defs>
          {terrain.map(plane => "path" in plane && (
            <clipPath key={plane.name} id={`${prefix}-${plane.name}`} clipPathUnits="objectBoundingBox">
              <path transform={`scale(${1 / width} ${1 / height})`} d={plane.path} />
            </clipPath>
          ))}
        </defs>
      </svg>}
      <div className="bloom-terrace-registration">
        {terrain.map(plane => (
          <div key={plane.name} className="bloom-terrace-plane" data-bloom-plane={plane.name}
            style={{ "--terrace-rate": plane.speed, "--terrace-rise": `${plane.rise}px` } as CSSProperties}>
            <div className="bloom-terrace-matte">
              <img src={colorfields ? `${valley}#${plane.name}` : valley} alt="" width={width} height={height} decoding="async" draggable={false}
                fetchPriority={plane.name === "paper-sky" ? "high" : "auto"}
                style={!colorfields && "path" in plane ? { clipPath: `url(#${prefix}-${plane.name})` } : undefined} />
              {plane.name === "paper-sky" && (
                <div className="bloom-terrace-flock" data-bloom-decor="flock">
                  <img src={flock} alt="" width={2172} height={724} decoding="async" draggable={false} />
                </div>
              )}
            </div>
          </div>
        ))}
        <div className="bloom-terrace-plane bloom-terrace-meadow" data-bloom-plane="indigo-umbels">
          <div className="bloom-terrace-matte">
            <MeadowPlate key={`${meadow}|${narrowMeadow ?? ""}`} wide={meadow} narrow={narrowMeadow} />
          </div>
        </div>
      </div>
      <div className="bloom-terrace-close" data-bloom-plane="specimen-flowers">
        <img src={flowers} alt="" width={width} height={height} decoding="async" draggable={false} />
      </div>
      <div className="bloom-terrace-close" data-bloom-plane="ink-leaves">
        <img src={edge} alt="" width={width} height={height} decoding="async" draggable={false} />
        {observer && (
          <div className="bloom-terrace-observer" data-bloom-decor="observer">
            <img src={observer} alt="" width={1024} height={1536} decoding="async" draggable={false} />
          </div>
        )}
      </div>
      <div className="bloom-terrace-rim bloom-terrace-rim--canopy" data-bloom-decor="canopy">
        <img src={canopy} alt="" width={2172} height={724} decoding="async" draggable={false} />
      </div>
      <div className="bloom-terrace-rim bloom-terrace-rim--sill" data-bloom-decor="sill">
        <img src={sill} alt="" width={2172} height={724} decoding="async" draggable={false} />
      </div>
    </div>
  )
}
