import type { ApiNormalizedResponse, ApiResponse, CreateOptionsConfig, LoginParams, LoginResult, RegisterParams} from "./types";

const BASE_PATH = "http://localhost:8000";
const API_PATH = BASE_PATH + "/api";
const CSRF = "/sanctum/csrf-cookie";  

function getCookie(name : string) {
  const v = document.cookie.split("; ").find(row => row.startsWith(name + "="));
  return v ? decodeURIComponent(v.split("=")[1]) : '';
}

const createOptions = (
  method: string,
  config?: CreateOptionsConfig
): RequestInit => {
  
  // 기본 헤더 설정 (Record<string, string> 타입을 지정하여 확장 가능하게 함)
  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  const options: RequestInit = {
    method,
    headers
  };

  if (config?.credentials) {
    options.credentials = "include";
  }
  if (config?.xsrftoken) { // CSRF 검증이 필요한 곳만
    headers["X-XSRF-TOKEN"] = getCookie("XSRF-TOKEN");
  }
  // if (config?.Authorization) {
  //   headers["Authorization"] = `Bearer ${config.Authorization}`
  // }

  if (config?.data) {
    headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(config.data);
  }

  return options;
};

const http = {
  get: (url: string, options?: CreateOptionsConfig) =>
    fetch(url, createOptions("GET", options)),

  post: (url: string, options?: CreateOptionsConfig) =>
    fetch(url, createOptions("POST", options)),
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

export const login_api = async (params : LoginParams): Promise<ApiResponse<LoginResult>> => {
  const response : Response = await http.post(`${API_PATH}/login`, { data : params, credentials: true, xsrftoken: true });
  const data : ApiNormalizedResponse<LoginResult> = await response.json();
  return data.data;
};

export const register_api = async (params : RegisterParams): Promise<ApiResponse<LoginResult>> => {
  const response : Response = await http.post(`${API_PATH}/register`, { data: params, credentials: true, xsrftoken: true });
  const data : ApiNormalizedResponse<LoginResult> = await response.json();
  return data.data;
};

export const LogOutAPI = async (): Promise<ApiResponse<void>> => {
  // const token = localStorage.getItem('token');
  // const response : Response = await http.post(`${API_PATH}/logout`, {Authorization: token});
  const response : Response = await http.post(`${API_PATH}/logout`, {credentials: true, xsrftoken: true });
  const data : ApiNormalizedResponse<void> = await response.json();
  return data.data; 
};

