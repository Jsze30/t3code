import { resolveSidebarRowLayout } from "./sidebarRowLayout";

// Jason's fork: cards always show two lines, whatever Settings says. Project and time on top,
// then the title with its terminal, pull request and issue badges. No branch or provider line.
export const MY_SIDEBAR_ROW_LAYOUT = resolveSidebarRowLayout({
  top: ["projectIcon", "projectName", "spacer", "time"],
  middle: ["title", "terminals", "pullRequest", "issues"],
  bottom: [],
  hidden: ["environment:wide", "branch:wide", "agents", "subagents"],
});
