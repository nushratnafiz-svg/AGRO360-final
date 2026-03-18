import nextConfig from "eslint-config-next";

const eslintConfig = [
  ...nextConfig,
  {
    ignores: ["node_modules/**", "android/**", ".next/**"],
  },
];

export default eslintConfig;
