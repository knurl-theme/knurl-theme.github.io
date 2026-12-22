/// <reference types="vite/client" />
declare module 'virtual:sizes/*' {
  const sizes: Record<string, [number, number]>;
  export default sizes;
}
