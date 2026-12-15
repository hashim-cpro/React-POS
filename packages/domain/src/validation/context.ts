import type { OpenTarget } from "../allocation/allocate.ts";
import type { PostingContext } from "../posting/context.ts";

export interface ValidationContext extends PostingContext {
  openTargets?: readonly OpenTarget[];
}
