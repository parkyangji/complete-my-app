import { useCallback } from "react";
import type { ApiResponse } from "../api/types";
import { APIException } from "../exception/APIException";

/**
 * hooks : "이 로직은 여기저기서 많이 쓰이는데, 데이터는 각자 따로 놀아야 해."
 * store : "이 데이터는 여기서 바꾸면 저기서도 똑같이 바뀌어야 해."
 */

// FIXED : alertOnFail 옵션 추가 고려 => isFailAlert 추가 (실패했을 때 alert를 띄울지 여부, 기본값은 true)
// T는 반환값, P는 매개변수(매개변수는 필수가 아님. 매개변수가 "있을 수도, 없을 수도" 있는 경우 (Optional))
export function useAPIRequest<T, P = void>(
  apiFunc: (params: P) => Promise<ApiResponse<T>>, 
  isFailAlert: boolean = true
) {
  // const [isLoading, setIsLoading] = useState(false);
  const request = useCallback(
    async (params?: P): Promise<ApiResponse<T>> => {
      // setIsLoading(true);
      // TODO : 로딩 스피너 고도화 하기 => React Query에서 전역 로딩 + 쿼리 캐시 적용 invalidate query
      const loadingSpennerEl = document.getElementById('loading-spinner') as HTMLElement;
      loadingSpennerEl.style.display = 'block';
      
      try {
        // JS 실행 기준: 넘어가긴 하는데, 파라미터가 없으니 그냥 무시돼서 결과는 동일. 
        // TS 타입 기준: 그런 호출 자체를 허용하지 않음(컴파일 에러).
        const res = await apiFunc(params as P); // P = void 인 경우 params는 자동으로 undefined
        if (isFailAlert && !res.success) {
          alert(res.message ?? "요청에 실패했습니다.");
        } 
        return res;
      // } catch (err : any) {
      } catch (err : unknown) {
        const msg = "예기치 못한 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
        // alert(msg);
        throw new APIException(msg, err);
      } finally {
        // setIsLoading(false);
        loadingSpennerEl.style.display = 'none';
      }
    },
    [apiFunc, isFailAlert]
  );

  return { request };
}