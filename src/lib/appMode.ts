/**
 * App modes:
 *  - "full"   (default): talks to the Spring Boot services, login required.
 *  - "static": no backend, no login. Only the Personal area, fed by files the
 *              user imports into this browser (IndexedDB). Used for the
 *              public static deploy — the build never contains personal data.
 */
export const STATIC_MODE = import.meta.env.VITE_APP_MODE === "static";
