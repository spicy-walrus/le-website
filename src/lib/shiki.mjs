// Tokyo Night's comment grey is 2.8:1 on its background; this one is 7.7:1 (WCAG AAA).
/** @type {{ name: string, span: (node: { properties: Record<string, unknown> }) => void }} */
export const readableComments = {
  name: "readable-comments",
  span(node) {
    const s = node.properties.style;
    if (typeof s === "string") node.properties.style = s.replace(/#51597d/gi, "#a3acdb");
  },
};
