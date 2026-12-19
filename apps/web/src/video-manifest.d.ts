/** Which mission videos exist — computed at build time by `apps/web/videoManifest.ts`
 *  (the shape is `VideoManifest` in features/videos/videoConvention.ts). */
declare module 'virtual:ready-video-manifest' {
  const manifest: Record<'en' | 'es' | 'fr', number[]>;
  export default manifest;
}

/** Which Beginner Videos exist — `videos/beginner/{lang}/{slug}.mp4`, computed at build time by
 *  `apps/web/videoManifest.ts` (the shape is `BeginnerVideoManifest` in videoConvention.ts). */
declare module 'virtual:ready-beginner-videos' {
  const manifest: Record<'en' | 'es' | 'fr', string[]>;
  export default manifest;
}
