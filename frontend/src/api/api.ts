import { Capacitor } from "@capacitor/core";
import { getMobileToken } from "../utils/auth/mobileTokenStorage";
import type { ApiNormalizedResponse, ApiResponse, ConditionRequest, CreateOptionsConfig, LoginRequest, LoginDataResponse, MobileAuthExchangeRequest, MobileAuthExchangeResponse, RegisterRequest, GoalState, UserGoal, DailyGoalsSummaryResponse, setDailyGoalSummaryResponse, UserGoalRequest, DailyRecord, MonthlySuccessRecordRequest, UserMyPageSummaryResponse, DailyGoalsRequest} from "./types";
import { API_PATH, BASE_PATH } from "../constants/routes";
import type { LoginUserDailyGoalsResponse } from "./types";
import type { WithdrawalResponse } from "./types";

// TODO : axios 라이브러리 사용시 X-XSRF-TOKEN 옵션 제공하여 대체 필요함
function getCookie(name : string) {
  const v = document.cookie.split("; ").find(row => row.startsWith(name + "="));
  return v ? decodeURIComponent(v.split("=")[1]) : '';
}

const createOptions = async (
  method: string,
  config?: CreateOptionsConfig
): Promise<RequestInit> => {
  
  // 기본 헤더 설정 (Record<string, string> 타입을 지정하여 확장 가능하게 함)
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  const options: RequestInit = {
    method,
    headers
  };

  const isNative = Capacitor.isNativePlatform();

  if (isNative) {
    const token = await getMobileToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  } else if (config?.credentials) {
    options.credentials = "include";
  }
  if (!isNative && config?.xsrftoken) { // CSRF 검증이 필요한 곳만
    headers["X-XSRF-TOKEN"] = getCookie("XSRF-TOKEN");
  }

  if (config?.data) {
    if (config.data instanceof FormData) {
      options.body = config.data;
    } else {
      headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(config.data);
    }
  }

  return options;
};

const http = {
  get: async (url: string, options?: CreateOptionsConfig) =>
    fetch(url, await createOptions("GET", options)),

  post: async (url: string, options?: CreateOptionsConfig) =>
    fetch(url, await createOptions("POST", options)),
};

export const Api = {
  ok<T>(content: T | null = null, message: string | null = null): ApiResponse<T> {
    return { success: true, message, content, errors: null };
  },

  fail<T>(message: string, errors: Record<string, string[]> | null = null): ApiResponse<T> {
    return { success: false, message, content: null, errors };
  },
};

// NOTE: 서버가 ApiNormalizedResponse 규격을 지키지 않으면 예외(APIException)로 처리한다.
export const get_csrf_token_api = async () : Promise<ApiResponse<void>> => {
    if (Capacitor.isNativePlatform()) {
      return Api.ok<void>(null, "앱에서는 CSRF 쿠키를 사용하지 않습니다.");
    }

    const CSRF = "/sanctum/csrf-cookie"; 
    const res : Response = await http.get(BASE_PATH + CSRF, { credentials: true });
    if (!res.ok) {
      return Api.fail("토큰 발급 실패");
    }
    return Api.ok<void>(null, "토큰 발급");
}

export const connect_cores_test_api = async (): Promise<ApiResponse<void>> => {
    const response : Response = await http.get(`${API_PATH}/test-cors`);
    const data : ApiNormalizedResponse<void> = await response.json();
    return data.data;
};

export const login_api = async (params : LoginRequest): Promise<ApiResponse<LoginDataResponse>> => {
  const response : Response = await http.post(`${API_PATH}/login`, { data : params, credentials: true, xsrftoken: true });
  const data : ApiNormalizedResponse<LoginDataResponse> = await response.json();
  return data.data;
};

export const get_login_user_daily_goals_api = async (): Promise<ApiResponse<LoginUserDailyGoalsResponse>> => {
  const response = await http.get(`${API_PATH}/get_login_user_daily_goals`, { credentials: true });
  const data: ApiNormalizedResponse<LoginUserDailyGoalsResponse> = await response.json();
  return data.data;
};

/**
 * 현재 로그인한 계정의 가이드 확인을 저장하고 갱신된 사용자 정보를 받는다.
 */
export const mark_onboarding_seen_api = async (): Promise<ApiResponse<LoginDataResponse>> => {
  const response = await http.post(`${API_PATH}/mark_onboarding_seen`, { credentials: true, xsrftoken: true });
  const data: ApiNormalizedResponse<LoginDataResponse> = await response.json();
  return data.data;
};

export const get_init_user_api = async (): Promise<ApiResponse<LoginDataResponse>> => {
  const response : Response = await http.get(`${API_PATH}/get_init_user`, { credentials: true });
  const data : ApiNormalizedResponse<LoginDataResponse> = await response.json();
  return data.data;
};

export const check_username_api = async (params : { username: string }): Promise<ApiResponse<{ available: boolean }>> => {
  const response : Response = await http.post(`${API_PATH}/check_username`, { data : params, credentials: true, xsrftoken: true });
  const data : ApiNormalizedResponse<{ available: boolean }> = await response.json();
  return data.data;
};

export const register_api = async (params : RegisterRequest): Promise<ApiResponse<LoginDataResponse>> => {
  const response : Response = await http.post(`${API_PATH}/register`, { data: params, credentials: true, xsrftoken: true });
  const data : ApiNormalizedResponse<LoginDataResponse> = await response.json();
  return data.data;
};

export const LogOutAPI = async (): Promise<ApiResponse<void>> => {
  // const token = localStorage.getItem('token');
  // const response : Response = await http.post(`${API_PATH}/logout`, {Authorization: token});
  const response : Response = await http.post(`${API_PATH}/logout`, {credentials: true, xsrftoken: true });
  const data : ApiNormalizedResponse<void> = await response.json();
  return data.data; 
};

export const exchange_mobile_auth_code_api = async (
  params: MobileAuthExchangeRequest
): Promise<ApiResponse<MobileAuthExchangeResponse>> => {
  const response = await http.post(`${API_PATH}/oauth/mobile/exchange`, { data: params });
  const data: ApiNormalizedResponse<MobileAuthExchangeResponse> = await response.json();
  return data.data;
};

export const user_goals_store_api = async (params : GoalState ): Promise<ApiResponse<void>> => {
  const response : Response = await http.post(`${API_PATH}/user_goals_store`, { data: params, credentials: true, xsrftoken: true });
  const data : ApiNormalizedResponse<void> = await response.json();
  return data.data;
};

export const set_daily_condition_api = async (params : ConditionRequest ): Promise<ApiResponse<DailyGoalsSummaryResponse>> => {
  const response : Response = await http.post(`${API_PATH}/set_daily_condition`, { data: params, credentials: true, xsrftoken: true });
  const data : ApiNormalizedResponse<DailyGoalsSummaryResponse> = await response.json();
  return data.data;
};

export const set_daily_goal_record_api = async (params : UserGoalRequest): Promise<ApiResponse<setDailyGoalSummaryResponse>> => {
  const response : Response = await http.post(`${API_PATH}/set_daily_goal_record`, { data: params, credentials: true, xsrftoken: true });
  const data : ApiNormalizedResponse<setDailyGoalSummaryResponse> = await response.json();
  return data.data;
};

export const get_current_daily_goals_api = async (): Promise<ApiResponse<DailyGoalsSummaryResponse>> => {
  const response = await http.get(`${API_PATH}/get_current_daily_goals`, { credentials: true });
  const data: ApiNormalizedResponse<DailyGoalsSummaryResponse> = await response.json();
  return data.data;
};

export const get_daily_goals_api = async (params : DailyGoalsRequest): Promise<ApiResponse<DailyGoalsSummaryResponse>> => {
  const response : Response = await http.post(`${API_PATH}/get_daily_goals`, { data: params, credentials: true, xsrftoken: true });
  const data : ApiNormalizedResponse<DailyGoalsSummaryResponse> = await response.json();
  return data.data;
};

export const get_monthly_records_api = async (params : MonthlySuccessRecordRequest): Promise<ApiResponse<DailyRecord[]>> => {
  const response : Response = await http.post(`${API_PATH}/get_monthly_records`, { data : params, credentials: true, xsrftoken: true });
  const data : ApiNormalizedResponse<DailyRecord[]> = await response.json();
  return data.data;
};

export const get_all_user_goals_api = async (): Promise<ApiResponse<UserGoal[]>> => {
  const response : Response = await http.get(`${API_PATH}/get_all_user_goals`, { credentials: true, xsrftoken: true });
  const data : ApiNormalizedResponse<UserGoal[]> = await response.json();
  return data.data;
};

export const get_my_page_summary_api = async (): Promise<ApiResponse<UserMyPageSummaryResponse>> => {
  const response : Response = await http.get(`${API_PATH}/get_my_page_summary`, { credentials: true, xsrftoken: true });
  const data : ApiNormalizedResponse<UserMyPageSummaryResponse> = await response.json();
  return data.data;
}

export const reset_records_api = async (): Promise<ApiResponse<void>> => {
  const response = await http.post(`${API_PATH}/reset_records`, { credentials: true, xsrftoken: true });
  const data: ApiNormalizedResponse<void> = await response.json();
  return data.data;
};

export const withdraw_api = async (): Promise<ApiResponse<WithdrawalResponse>> => {
  const response = await http.post(`${API_PATH}/withdraw`, { credentials: true, xsrftoken: true });
  const data: ApiNormalizedResponse<WithdrawalResponse> = await response.json();
  return data.data;
};

export const set_user_day_ends_at_api = async (params : { day_ends_at: string }): Promise<ApiResponse<void>> => {
  const response : Response = await http.post(`${API_PATH}/set_user_day_ends_at`, { data: params, credentials: true, xsrftoken: true });
  const data : ApiNormalizedResponse<void> = await response.json();
  return data.data;
}

export const update_profile_api = async (formData: FormData): Promise<ApiResponse<LoginDataResponse>> => {
  const response: Response = await http.post(`${API_PATH}/update_profile`, {data: formData,credentials: true,xsrftoken: true});
  const data: ApiNormalizedResponse<LoginDataResponse> = await response.json();
  return data.data;
}
