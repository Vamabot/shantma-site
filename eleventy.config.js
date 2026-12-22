export default function (eleventyConfig) {
  // Everything in src/assets is copied to the site root unchanged.
  eleventyConfig.addPassthroughCopy({ "src/assets": "/" });
  // ...and never processed as templates (otherwise checkin.html would also be
  // written to a second, unprotected address).
  eleventyConfig.ignores.add("src/assets/**");

  eleventyConfig.addFilter("jsonld", (value) => JSON.stringify(value, null, 2));

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk",
  };
}
