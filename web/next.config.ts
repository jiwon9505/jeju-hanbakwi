import type { NextConfig } from "next";

// 교재용으로 설정을 최소로 유지합니다.
const nextConfig: NextConfig = {
  // 샘플 사진은 위키미디어 공용의 저작권 없는 사진입니다. 이 주소의 사진만 허용합니다.
  images: {
    // 75 는 기본, 90 은 AI 실사화 사진처럼 원본이 작아 압축을 덜 해야 하는 사진용
    qualities: [75, 90],
    remotePatterns: [{ protocol: "https", hostname: "upload.wikimedia.org", pathname: "/wikipedia/commons/**" }],
  },
  // Tailwind CSS v4 를 Turbopack 에서 처리하는 설정 (create-next-app 이 만들어 준 그대로)
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
