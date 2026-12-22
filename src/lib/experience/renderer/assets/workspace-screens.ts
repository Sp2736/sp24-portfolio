export type WorkspaceDisplayId = "laptop-code" | "pc-split";

export type WorkspaceDisplayDescriptor = Readonly<{
  id: WorkspaceDisplayId;
  role: "coding" | "analytics-and-music";
  poweredOn: true;
  panes: readonly Readonly<{
    id: string;
    uMin: number;
    uMax: number;
    vMin: number;
    vMax: number;
  }>[];
}>;

/**
 * Hard owner requirement: EXACTLY TWO physical powered-on displays:
 * 1. laptop-code: dark developer coding artwork
 * 2. pc-split: ONE physical monitor divided ~60% analytics / ~40% music
 *
 * Original abstract graphic geometry only — zero screenshots, zero real code,
 * zero proprietary VS Code / Spotify / TradingView branding or live APIs.
 */
export const WORKSPACE_DISPLAYS: readonly WorkspaceDisplayDescriptor[] =
  Object.freeze([
    Object.freeze({
      id: "laptop-code",
      role: "coding",
      poweredOn: true,
      panes: Object.freeze([
        Object.freeze({ id: "code-sidebar", uMin: 0.0, uMax: 0.16, vMin: 0.0, vMax: 1.0 }),
        Object.freeze({ id: "code-editor", uMin: 0.16, uMax: 0.82, vMin: 0.0, vMax: 1.0 }),
        Object.freeze({ id: "code-notes", uMin: 0.82, uMax: 1.0, vMin: 0.0, vMax: 1.0 }),
      ]),
    }),
    Object.freeze({
      id: "pc-split",
      role: "analytics-and-music",
      poweredOn: true,
      panes: Object.freeze([
        Object.freeze({ id: "pc-analytics", uMin: 0.0, uMax: 0.6, vMin: 0.0, vMax: 1.0 }),
        Object.freeze({ id: "pc-music", uMin: 0.6, uMax: 1.0, vMin: 0.0, vMax: 1.0 }),
      ]),
    }),
  ]);

export function validateWorkspaceDisplays(): Readonly<{
  valid: boolean;
  count: number;
  issues: readonly string[];
}> {
  const issues: string[] = [];
  if (WORKSPACE_DISPLAYS.length !== 2) {
    issues.push(`Expected exactly 2 physical displays, found ${WORKSPACE_DISPLAYS.length}.`);
  }
  for (const d of WORKSPACE_DISPLAYS) {
    if (!d.poweredOn) {
      issues.push(`Display "${d.id}" must remain powered ON.`);
    }
    let cursor = 0;
    for (const pane of d.panes) {
      if (pane.uMin < cursor - 1e-6 || pane.uMax <= pane.uMin || pane.uMax > 1.0 + 1e-6) {
        issues.push(`Invalid pane UV span on "${d.id}/${pane.id}".`);
      }
      cursor = pane.uMax;
    }
  }
  const pc = WORKSPACE_DISPLAYS.find((d) => d.id === "pc-split");
  const analyticsWidth = pc ? pc.panes[0].uMax - pc.panes[0].uMin : 0;
  const musicWidth = pc ? pc.panes[1].uMax - pc.panes[1].uMin : 0;
  if (Math.abs(analyticsWidth - 0.6) > 1e-6 || Math.abs(musicWidth - 0.4) > 1e-6) {
    issues.push("PC monitor must split 60/40 between analytics and music panes.");
  }

  return Object.freeze({
    valid: issues.length === 0,
    count: WORKSPACE_DISPLAYS.length,
    issues: Object.freeze(issues),
  });
}
