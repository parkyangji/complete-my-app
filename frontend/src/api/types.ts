/**
 * 단수 객체형으로 명명짓는다.
 * 기본 모델 타입은 단수 테이블명대로 정의한다.
 * ~ Props, Request , Response
 */

// void - “아예 전달할 값이 없다 / 받을 필요가 없다”
// null - “값은 있는데, 그 값이 ‘없음(null)’이다”
export interface ApiResponse<T> {
  success: boolean; // result.success (내가 정한 로직): 서버 개발자가 로직상 성공했다고 표시했는가?
  message: string | null;
  content: T | null;
  errors: Record<string, string[]> | null;
}

export interface ApiNormalizedResponse<T> {
  ok: boolean;
  state: number;
  data: ApiResponse<T>
}

export interface CreateOptionsConfig {
  // Authorization?: string | null;
  xsrftoken? : boolean;
  credentials?: boolean;
  data?: object | FormData;
};

export type AuthClientType = "web" | "mobile";

export interface MobileAuthExchangeRequest {
  code: string;
}

export interface MobileAuthExchangeResponse extends LoginDataResponse {
  token: string;
}

export interface RegisterRequest extends LoginRequest{
  username : string
  nickname : string
  phone : string,
  passwordCheck: string;
}

export interface UserResponse extends RegisterRequest {
  created_at : string,
  profile_url : string | null,
  default_profile_url : string,
  onboarding_seen_at: string | null,
}

export interface LoginRequest {
  username : string;
  password : string;
}

export interface LoginDataResponse {
  // token: string;
  user: UserResponse;
}

export type LoginUserDailyGoalsResponse =
  | { user: null; daily_goals: null }
  | { user: UserResponse; daily_goals: DailyGoalsSummaryResponse };

export interface WithdrawalResponse {
  status: "completed" | "withdrawal_pending";
}

export interface ConditionRequest {
  condition_type : GoalLevel;
}

export type GoalLevel = "low" | "mid" | "high"

export type RecordStatus = "active" | "closed" | "reset";

export interface GoalItem {
  id: string // nanoid 로 생성한 id
  content: string
}

export interface GoalState {
  low: GoalItem[]
  mid: GoalItem[]
  high: GoalItem[]
}

export interface UserGoalRequest {
  condition_type : GoalLevel,
  goal_title : string,
}

export interface DailyGoalsRequest {
  record_date : string,
  include_streak : boolean,
}

export interface UserGoal extends UserGoalRequest {
  is_active: string
}

export interface DailyRecord {
  selected_condition_type : GoalLevel,
  is_success : boolean,
  memo : string,
  record_date : string,
}

export interface DailyRecordGoal {
  daily_record_id : number,
  user_goal_id : number,
  goal_title_snapshot : string,
  condition_type_snapshot : string
}

export interface setDailyGoalSummaryResponse {
  is_success : boolean,
  record_status : RecordStatus,
  daily_record_goals : DailyRecordGoal[],
  streak_count : number | null,
}

export interface DailyGoalsSummaryResponse {
  record_date : string | null,
  current_record_date : string | null,
  current_day_ends_at : string | null,
  selected_today_condition : GoalLevel | null,
  is_success : boolean,
  record_status : RecordStatus | null,
  scheduled_day_ends_at : string | null,
  daily_record_goals : DailyRecordGoal[],
  user_goals : UserGoal[],
  streak_count : number | null,
}

export interface MonthlySuccessRecordRequest {
  year : number,
  month : number,
}

export interface UserMyPageSummaryResponse {
  day_ends_at : string,
  profile_url : string | null,
}
