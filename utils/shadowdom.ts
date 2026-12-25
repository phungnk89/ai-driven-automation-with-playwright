/** Form-associated custom element used by /shadowdom_advanced. */
export type StarRatingElement = HTMLElement & {
  value: string;
  shadowRoot: ShadowRoot;
  internals: ElementInternals;
};
