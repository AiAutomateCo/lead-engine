// Phones keep the big background pictures for a day instead of asking for them again on every visit.
// If you change one of these pictures, give it a new file name so everyone sees it right away.
export default {
  async headers() {
    return ["chicago-lit", "chicago-tall-lit", "chicago-purple", "chicago-tall-purple", "chicago-depth", "chicago-tall-depth", "turbine"].map((name) => ({
      source: `/${name}.webp`,
      headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
    }));
  },
};
