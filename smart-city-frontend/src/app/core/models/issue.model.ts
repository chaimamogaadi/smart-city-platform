export type IssueCategory =
  | 'ROAD_DAMAGE'
  | 'WATER_LEAK'
  | 'ELECTRICITY'
  | 'WASTE_MANAGEMENT'
  | 'PUBLIC_SAFETY'
  | 'PARKS_AND_GREEN'
  | 'NOISE_COMPLAINT'
  | 'OTHER';

export type IssueStatus =
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'IN_PROGRESS'
  | 'RESOLVED'
  | 'REJECTED'
  | 'CLOSED';

export type IssuePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface CreateIssueRequest {
  title: string;
  description: string;
  category: IssueCategory;
  priority?: IssuePriority;
  location: string;
  latitude?: number;
  longitude?: number;
  imageUrl?: string;
}

export interface UpdateIssueRequest {
  status?: IssueStatus;
  priority?: IssuePriority;
  adminNotes?: string;
  assignedToUserId?: number;
}

export interface IssueResponse {
  id: number;
  title: string;
  description: string;
  category: IssueCategory;
  status: IssueStatus;
  priority: IssuePriority;
  location: string;
  latitude?: number;
  longitude?: number;
  reportedByUserId: number;
  reportedByEmail: string;
  imageUrl?: string;
  adminNotes?: string;
  assignedToUserId?: number;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
}