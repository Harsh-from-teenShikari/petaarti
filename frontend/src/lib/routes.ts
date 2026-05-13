export const DEMO_MERCHANT_ID = "demo";

export const routes = {
  home: "/",
  login: "/login",
  register: "/register",
  dashboard: "/dashboard",
  ghostcrowd: "/ghostcrowd",
  menu: (merchantId = DEMO_MERCHANT_ID) => `/menu/${merchantId}`,
  table: (merchantId = DEMO_MERCHANT_ID) => `/table/${merchantId}`,
};
