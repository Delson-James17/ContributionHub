export type TimelineEventType =
  | "created"
  | "edited"
  | "approved"
  | "rejected"
  | "progress"
  | "comment"
  | "requested_done"
  | "done_vote"
  | "completed";

export interface TimelineEvent {
  id: number;
  project_id: number;
  type: TimelineEventType;
  message: string;
  created_by: number;
  percentage?: number | null;
  created_at: string;
}
