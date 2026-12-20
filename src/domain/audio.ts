import type { Availability } from "./identity";

export type Soundtrack = Readonly<{
  id: string;
  title: string;
  availability: Availability;
  audioAssetId?: string;
  loop: boolean;
  mood?: string;
}>;
