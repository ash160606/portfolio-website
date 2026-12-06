/**
 * @portfolio/content — every piece of site text and data.
 *
 * Each data file is parsed here, at import time. A bad entry throws an error
 * naming the field, which fails `next build` before it can reach production.
 */
import { z } from "zod";
import { projects as projectsData } from "./data/projects";
import { site as siteData } from "./data/site";
import { timeline as timelineData } from "./data/timeline";
import { tools as toolsData } from "./data/tools";
import { Project, Site, TimelineEntry, ToolGroup } from "./schemas";

export const site = Site.parse(siteData);
export const timeline = z.array(TimelineEntry).parse(timelineData);
export const tools = z.array(ToolGroup).length(3).parse(toolsData);
export const projects = z.array(Project).parse(projectsData);

export { formatRange } from "./format";
export {
  type Link,
  PLACEHOLDER,
  type Project,
  type Site,
  type SiteLink,
  type TimelineEntry,
  type ToolGroup,
} from "./schemas";
