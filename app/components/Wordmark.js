"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { useTheme } from "./theme";

const MetallicPaint = dynamic(() => import("./react-bits/MetallicPaint"), { ssr: false });

// The logo's lettering (Bodoni Moda, outlined)
const LETTERS = "M27 70V69H67.4V70ZM55.6 0 90.6 101H100.3V102H57.5V101H70.4L44.5 21L16.5 101H32V102H2.7V101H15.4L50.8 0ZM204.1 2V3H191.1V71.3Q191.1 87.8 183.8 95.9Q176.5 104 160.4 104Q142.3 104 133.9 96.3Q125.5 88.6 125.5 71.3V3H113.5V2H156.3V3H143V70Q143 76.6 143.9 82.4Q144.7 88.3 147 92.7Q149.3 97.2 153.5 99.7Q157.8 102.3 164.5 102.3Q172.6 102.3 178.4 99Q184.1 95.7 187.1 88.9Q190.1 82.1 190.1 71.3V3H177.7V2ZM236.1 102V101H250.7V3H240.3Q234.7 3 230.8 5.3Q226.9 7.6 224.3 11.7Q221.8 15.9 220.4 21.4Q219 26.9 218.6 33.2H217.6V2H301.4V33.2H300.4Q299.9 26.9 298.5 21.4Q297.1 15.9 294.6 11.7Q292 7.6 288.1 5.3Q284.2 3 278.6 3H268.2V101H282.9V102ZM362.2 103.3Q351.7 103.3 343.5 99.4Q335.3 95.5 329.6 88.5Q323.9 81.5 320.9 72.1Q317.9 62.8 317.9 52Q317.9 41.2 321.1 31.9Q324.2 22.5 330.1 15.5Q335.9 8.5 344.1 4.6Q352.2 0.7 362.2 0.7Q372.1 0.7 380.3 4.6Q388.4 8.5 394.3 15.5Q400.1 22.5 403.3 31.9Q406.4 41.2 406.4 52Q406.4 62.8 403.4 72.1Q400.5 81.5 394.8 88.5Q389.1 95.5 380.8 99.4Q372.6 103.3 362.2 103.3ZM362.2 102.4Q369.9 102.4 374.6 98.3Q379.3 94.1 381.9 87Q384.4 80 385.4 70.9Q386.3 61.8 386.3 52Q386.3 42.1 385.2 33.1Q384.1 24 381.4 17Q378.7 9.9 374 5.7Q369.3 1.6 362.2 1.6Q355 1.6 350.3 5.7Q345.6 9.9 342.9 17Q340.2 24.1 339.1 33.1Q338 42.1 338 52Q338 61.8 338.9 70.9Q339.9 80 342.4 87Q345 94.1 349.8 98.3Q354.6 102.4 362.2 102.4ZM470.8 103.3 433.7 2H451.3L479.6 78.2L506.4 2H507.5L472 103.3ZM434.2 2V101H444.4V102H423.6V101H433.2V3H423V2ZM533.9 2V3H524.6V101H533.9V102H496.4V101H507.1V2ZM571.6 70V69H612V70ZM600.1 0 635.1 101H644.9V102H602.1V101H614.9L589.1 21L561 101H576.6V102H547.2V101H559.9L595.3 0ZM676.7 102V101H691.3V3H680.9Q675.3 3 671.4 5.3Q667.5 7.6 664.9 11.7Q662.4 15.9 661 21.4Q659.6 26.9 659.2 33.2H658.2V2H742V33.2H741Q740.5 26.9 739.1 21.4Q737.7 15.9 735.2 11.7Q732.6 7.6 728.7 5.3Q724.8 3 719.2 3H708.8V101H723.5V102ZM755.3 102V101H767.3V3H755.3V2H829.1V29.3H828.1Q827.5 22.2 824.6 16.2Q821.6 10.2 816.2 6.6Q810.7 3 802.9 3H784.8V101H801.6Q810.7 101 816.7 97.3Q822.6 93.6 825.8 87Q828.9 80.5 829.5 72H830.5V102ZM806.7 66.1Q806.1 61.7 803.7 58.2Q801.4 54.7 797.9 52.7Q794.5 50.8 790.7 50.8H779.9V49.8H790.7Q794.5 49.8 797.9 48Q801.4 46.2 803.7 42.8Q806.1 39.5 806.7 35.1H807.7V66.1ZM895.6 103.3Q881.3 103.3 870.7 96.7Q860.2 90 854.4 78.4Q848.7 66.8 848.7 52Q848.7 37.1 854.4 25.5Q860.2 14 870.7 7.3Q881.3 0.7 895.6 0.7Q902 0.7 907.6 2.9Q913.1 5.1 917.4 9.1L927.5 2H928.4V30.5H927.3Q925.9 22.2 921.5 15.8Q917.1 9.4 910.8 5.8Q904.4 2.1 896.9 2.1Q889 2.1 883.6 6.5Q878.1 10.8 874.9 18Q871.7 25.2 870.2 34Q868.8 42.9 868.8 52Q868.8 61.1 870.2 69.9Q871.7 78.8 874.9 86Q878.1 93.2 883.6 97.5Q889 101.9 896.9 101.9Q903.7 101.9 909.2 99.6Q914.6 97.4 918.6 93.5Q922.7 89.5 925.2 84.4Q927.7 79.3 928.7 73.5H929.7V102H928.8L919.6 94.2Q915.2 98.5 909.1 100.9Q903 103.3 895.6 103.3ZM994 103.3Q983.6 103.3 975.4 99.4Q967.2 95.5 961.5 88.5Q955.7 81.5 952.7 72.1Q949.8 62.8 949.8 52Q949.8 41.2 952.9 31.9Q956.1 22.5 961.9 15.5Q967.8 8.5 975.9 4.6Q984.1 0.7 994 0.7Q1004 0.7 1012.1 4.6Q1020.3 8.5 1026.1 15.5Q1032 22.5 1035.1 31.9Q1038.3 41.2 1038.3 52Q1038.3 62.8 1035.3 72.1Q1032.3 81.5 1026.6 88.5Q1020.9 95.5 1012.7 99.4Q1004.5 103.3 994 103.3ZM994 102.4Q1001.7 102.4 1006.5 98.3Q1011.2 94.1 1013.8 87Q1016.3 80 1017.2 70.9Q1018.2 61.8 1018.2 52Q1018.2 42.1 1017 33.1Q1015.9 24 1013.3 17Q1010.6 9.9 1005.9 5.7Q1001.2 1.6 994 1.6Q986.9 1.6 982.2 5.7Q977.5 9.9 974.8 17Q972.1 24.1 971 33.1Q969.9 42.1 969.9 52Q969.9 61.8 970.8 70.9Q971.8 80 974.3 87Q976.9 94.1 981.6 98.3Q986.4 102.4 994 102.4Z";
const BOX = "0 -3 1044 110";
const SHAPE = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1044" height="110" viewBox="${BOX}"><path d="${LETTERS}"/></svg>`)}`;

// The name in liquid metal. Plain gradient lettering until the shader is needed, on phones
// (too small to read as liquid, and costly to prepare), or if it can't run.
export default function Wordmark() {
  const ref = useRef(null);
  const theme = useTheme();
  const [liquid, setLiquid] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      if (ref.current.offsetWidth >= 700 && document.createElement("canvas").getContext("webgl2")) setLiquid(true);
    }, { rootMargin: "500px 0px" });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <div className="wordmark" ref={ref} aria-hidden="true">
      <svg viewBox={BOX}>
        <defs>
          <linearGradient id="metal-word" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="var(--logo-1)" /><stop offset=".35" stopColor="var(--logo-2)" /><stop offset=".6" stopColor="var(--logo-3)" /><stop offset=".8" stopColor="var(--logo-4)" /><stop offset="1" stopColor="var(--logo-5)" />
          </linearGradient>
        </defs>
        <path d={LETTERS} fill="url(#metal-word)" />
      </svg>
      {liquid && (
        <MetallicPaint
          key={theme} imageSrc={SHAPE} scale={1} color={theme === "light" ? "#3b6fd4" : "#e9edf2"}
          density={3} softness={0.12} dispersion={0.12} distortion={0.05} edgeBend={0.7} speed={0.7} mouseTilt={0.4} lightMode={theme === "light"} dpr={1.5}
        />
      )}
    </div>
  );
}
