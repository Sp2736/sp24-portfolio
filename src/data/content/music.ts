import type { ContentEntry } from "../../domain";

export const MUSIC_CONTENT: readonly ContentEntry[] = [
  {
    id: "music-playlists-pending",
    kind: "playlist",
    title: "Listening Collections",
    availability: "pending",
    summary:
      "Curated playlist links and listening notes will be added once owner-supplied.",
  },
];
