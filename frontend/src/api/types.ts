import type { GoalLevel } from "../store/useGoalSetupStore";

export interface TestState {
  message: string;
  server_time: string;
}

export interface RegisterParams extends LoginParams{
  name : string
  nickname : string
  phone : string
}

export interface LoginParams {
  username : string;
  password : string;
}

export interface LoginResult {
  // token: string;
  user: RegisterParams;
}

export interface ConditionParams {
  condition_type : GoalLevel;
}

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
  data?: object;
};