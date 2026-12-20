import { useCallback } from "react";
import type { ApiResponse } from "../api/types";
import { APIException } from "../exception/APIException";
import { useAlertStore } from "../store/useAlertStore";

/**
 * !!! React에서 hook은 반드시 이름이 use로 시작해야 합니다.
 * hooks : "이 로직은 여기저기서 많이 쓰이는데, 데이터는 각자 따로 놀아야 해. (컴포넌트에서 상태/기능을 꺼내 쓰는 함수)"
 * store : "이 데이터는 여기서 바꾸면 저기서도 똑같이 바뀌어야 해. (상태 보관)"
 */

// FIXED : alertOnFail 옵션 추가 고려 => isFailAlert 추가 (실패했을 때 alert를 띄울지 여부, 기본값은 true) => isAlert로 변경하여 성공/실패 여부와 상관없이 alert를 띄울지 여부를 결정하도록 변경.
// T는 반환값, P는 매개변수(매개변수는 필수가 아님. 매개변수가 "있을 수도, 없을 수도" 있는 경우 (Optional))
export function useAPIRequest<T, P = void>(
  apiFunc: (params: P) => Promise<ApiResponse<T>>, 
  isAlert: boolean = false,
  showGlobalSpinner: boolean = true // false로 설정하면 로딩 스피너를 띄우지 않음. 스켈레톤 UI를 띄우는 경우 false로 설정해야 하고 로드할 때 전체 페이지 클릭을 막고 싶다면 true로 설정해도 무방함.
) {
  const showAlert = useAlertStore((state) => state.showAlert);

  const request = useCallback(
    async (params?: P, useGlobalSpinner = showGlobalSpinner): Promise<ApiResponse<T>> => {
      const loadingSpinner = useGlobalSpinner ? document.getElementById('loading-spinner') : null;
      if (loadingSpinner) loadingSpinner.style.display = 'block';
      
      try {
        // JS 실행 기준: 넘어가긴 하는데, 파라미터가 없으니 그냥 무시돼서 결과는 동일. 
        // TS 타입 기준: 그런 호출 자체를 허용하지 않음(컴파일 에러).
        const res = await apiFunc(params as P); // P = void 인 경우 params는 자동으로 undefined
        console.log("useAPIRequest - ", res);
        if (isAlert && res.message) {
          if (res.success) {
            // alert(res.message);
            showAlert({
              type: 'success',
              message: res.message,
            });
          } else {
            // alert(res.message);
            showAlert({
              type: 'error',
              message: res.message,
            });
          }
        }
        // if (isAlert && res.message) {
        //   console.log(res.message);
        // }
        return res;
      // } catch (err : any) {
      } catch (err : unknown) {
        const msg = "예기치 못한 오류가 발생했습니다. 잠시 후 다시 시도해주세요.";
        // alert(msg);
        throw new APIException(msg, err);
      } finally {
        if (loadingSpinner) loadingSpinner.style.display = 'none';
      }
    },
    [apiFunc, isAlert, showAlert, showGlobalSpinner]
  );

  return { request };
}
