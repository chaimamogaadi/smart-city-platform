export type NotificationType =
  | 'ISSUE_STATUS_CHANGE'
  | 'ISSUE_CREATED'
  | 'ISSUE_ASSIGNED'
  | 'SYSTEM_ALERT'
  | 'ANNOUNCEMENT';

export interface NotificationResponse {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
}

export interface DashboardStatsResponse {
  totalUsers: number;
  totalIssues: number;
  pendingIssues: number;
  resolvedIssues: number;
  inProgressIssues: number;
  issuesByStatus: Record<string, number>;
  issuesByCategory: Record<string, number>;
}