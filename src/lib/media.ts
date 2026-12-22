// Cinematic background footage (royalty-free, Pexels). Used as animated section backgrounds.
export const VIDEOS = {
  // People circumambulating the Kaaba in Makkah.
  kaaba: "https://videos.pexels.com/video-files/5798349/5798349-hd_1920_1080_30fps.mp4",
  kaabaCrowd: "https://videos.pexels.com/video-files/35098658/14869477_3840_2160_60fps.mp4",
  // Worshippers praying inside a mosque.
  prayer: "https://videos.pexels.com/video-files/20357855/20357855-uhd_3840_2160_50fps.mp4",
  // Calm nature: sunlight through a misty forest.
  nature: "https://videos.pexels.com/video-files/10978948/10978948-hd_1920_1080_30fps.mp4",
} as const;

export type VideoKey = keyof typeof VIDEOS;
