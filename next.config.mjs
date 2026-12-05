const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
if (basePath && !/^\/[\w.-]+$/.test(basePath)) throw new Error('NEXT_PUBLIC_BASE_PATH must be empty or a single repository path');
export default {
  output: 'export',
  agentRules: false,
  experimental: { agentUpgrade: false },
  basePath,
  trailingSlash: true,
  images: { unoptimized: true }
};
