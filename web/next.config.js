/** @type {import('next').NextConfig} */
const nextConfig =
  process.env.NODE_ENV === "development"
    ? {
        // 개발할 때만 쓴다. 화면(3000)이 받은 API 요청을 API 서버(8000)로 넘긴다.
        rewrites: async () => [{ source: "/scans/:path*", destination: "http://127.0.0.1:8000/scans/:path*" }],
        skipTrailingSlashRedirect: true,
      }
    : {
        // 빌드하면 out 폴더에 정적 파일이 나온다. API 서버가 그 폴더를 화면으로 보여 준다.
        output: "export",
        trailingSlash: true,
      };

module.exports = nextConfig;
