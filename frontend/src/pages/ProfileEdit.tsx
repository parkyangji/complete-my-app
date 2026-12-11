import { faCircleXmark } from "@fortawesome/free-solid-svg-icons";
import Header from "../components/Header"
import { useLoginStore } from "../store/useUserStore";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { update_profile_api } from "../api/api";
import { useAPIRequest } from "../hooks/useAPIRequest";
import { useController, useForm, type SubmitHandler } from "react-hook-form";
import { useNavigate } from "react-router";
import { ROUTES } from "../constants/routes";

const MAX_NICKNAME_LENGTH = 10;

interface ProfileEditForm {
  nickname: string;
}

function ProfileEdit() {
  const navigate = useNavigate();
  const loginUser = useLoginStore((state) => state.user);
  const setLogin = useLoginStore((state) => state.setLogin);
  const savedNickname = loginUser?.user.nickname ?? "";
  const defaultProfileUrl = loginUser?.user.default_profile_url ?? "";
  const joinedAt = loginUser?.user.created_at ?? "";
  const { request: updateProfile } = useAPIRequest(update_profile_api, true);

  const {
    control,
    handleSubmit,
    formState: { isValid, isSubmitting },
  } = useForm<ProfileEditForm>({
    mode: "onChange",
    defaultValues: {
      nickname: savedNickname,
    },
  });

  const {
    field: nicknameField,
    fieldState: { error: nicknameError },
  } = useController({
    control,
    name: "nickname",
    rules: {
      required: "닉네임을 입력해주세요.",
      maxLength: {
        value: MAX_NICKNAME_LENGTH,
        message: `닉네임은 ${MAX_NICKNAME_LENGTH}자 이하로 입력해주세요.`,
      },
      validate: (value) => Boolean(value.trim()) || "닉네임을 입력해주세요.",
    },
  });

  const handleSave: SubmitHandler<ProfileEditForm> = async (formValues) => {
    const formData = new FormData();
    formData.append("nickname", formValues.nickname.trim());

    const result = await updateProfile(formData);
    if (result.success && result.content) {
      setLogin(result.content);
      navigate(ROUTES.MY_PAGE);
    }
  };

  // TODO : 프로필 이미지 변경 기능 추가 필요, 빠른 배포를 위해 우선 프로필 이미지 업로드 기능 제외 (ProfileEdit_backup.tsx 원본 참고)
  return (
    <>
      <Header title="프로필 편집" />
      <form
        onSubmit={handleSubmit(handleSave)}
        className="flex flex-1 flex-col gap-5 bg-grey-bg px-5 pb-5 pt-5 overflow-y-auto"
      >
        <div className="flex flex-col items-center gap-7 justify-center app-card-ui">
          {defaultProfileUrl && (
            <img
              src={defaultProfileUrl}
              alt="기본 프로필 이미지"
              className="h-30 w-30 shrink-0 rounded-full object-cover"
            />
          )}
          <div className="flex w-full flex-col gap-5">
            {/* 닉네임 */}
            <div className="flex items-center gap-6 justify-between">
              <span className="text-small text-grey-dark">닉네임</span>
              <div className="flex flex-1 flex-col gap-1">
                <div className="flex items-center justify-end gap-2 border-b border-grey-bg">
                  <input
                    type="text"
                    maxLength={MAX_NICKNAME_LENGTH}
                    aria-label="닉네임"
                    aria-describedby={nicknameError ? "nickname-validation-message" : undefined}
                    aria-invalid={Boolean(nicknameError)}
                    {...nicknameField}
                    className="min-w-0 flex-1 bg-transparent text-body font-bold outline-none"
                  />
                  <div className="flex gap-1.5 items-center">
                    {nicknameField.value && (
                      <button
                        type="button"
                        aria-label="닉네임 지우기"
                        onClick={() => nicknameField.onChange("")}
                      >
                        <FontAwesomeIcon className="text-description text-grey" icon={faCircleXmark} />
                      </button>
                    )}
                    <span className="text-small text-grey-dark">{nicknameField.value.length}/{MAX_NICKNAME_LENGTH}</span>
                  </div>
                </div>
                {nicknameError?.message && (
                  <p id="nickname-validation-message" role="alert" className="text-small text-red-500">
                    {nicknameError.message}
                  </p>
                )}
              </div>
            </div>
            {/* 가입일 */}
            <div className="flex items-center gap-6 justify-between">
              <span className="text-small text-grey-dark">가입일</span>
              <span className="flex-1 border-b border-grey-bg text-body font-bold">{joinedAt}</span>
            </div>
          </div>
        </div>
        <div>
          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="app-submit-btn app-submit-btn-brand disabled:cursor-not-allowed disabled:opacity-60"
          >
            저장
          </button>
        </div>
      </form>
    </>
  )
}

export default ProfileEdit
