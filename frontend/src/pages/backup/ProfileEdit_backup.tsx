import { faCircleXmark } from "@fortawesome/free-solid-svg-icons";
import Header from "../../components/Header"
import { useLoginStore } from "../../store/useUserStore";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useMypageSummaryStore } from "../../store/useMypageSummaryStore";
import { faCamera } from "@fortawesome/free-regular-svg-icons";
import { useEffect, useMemo, useRef } from "react";
import { update_profile_api } from "../../api/api";
import { useAPIRequest } from "../../hooks/useAPIRequest";
import { useController, useForm, useWatch, type SubmitHandler } from "react-hook-form";
import { useNavigate } from "react-router";
import { ROUTES } from "../../constants/routes";

const MAX_NICKNAME_LENGTH = 10;
const MAX_PROFILE_IMAGE_SIZE = 2 * 1024 * 1024;

interface ProfileEditForm {
  nickname: string;
  profileImage: FileList;
}

function ProfileEdit() {
  const navigate = useNavigate();
  const loginUser = useLoginStore((state) => state.user);
  const setLogin = useLoginStore((state) => state.setLogin);
  const profileUrl = useMypageSummaryStore((state) => state.mypageSummary.profile_url);
  const savedNickname = loginUser?.user.nickname ?? "";
  const defaultProfileUrl = loginUser?.user.default_profile_url ?? "";
  const joinedAt = loginUser?.user.created_at ?? "";
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { request: updateProfile } = useAPIRequest(update_profile_api, true);

  const {
    register,
    control,
    handleSubmit,
    resetField,
    formState: { errors, isValid, isSubmitting },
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

  const profileImages = useWatch({ control, name: "profileImage" });
  const selectedImage = profileImages?.[0] ?? null;
  const {
    ref: profileImageRegisterRef,
    ...profileImageField
  } = register("profileImage", {
    validate: {
      imageType: (files) =>
        !files?.[0] || files[0].type.startsWith("image/") || "이미지 파일만 선택할 수 있어요.",
      imageSize: (files) =>
        !files?.[0] || files[0].size <= MAX_PROFILE_IMAGE_SIZE || "프로필 이미지는 2MB 이하로 선택해주세요.",
    },
  });
  const selectedImageUrl = useMemo(() => {
    if (!selectedImage || !selectedImage.type.startsWith("image/") || selectedImage.size > MAX_PROFILE_IMAGE_SIZE) {
      return "";
    }

    return URL.createObjectURL(selectedImage);
  }, [selectedImage]);
  const previewUrl = selectedImageUrl || profileUrl || defaultProfileUrl;

  useEffect(() => {
    return () => {
      if (selectedImageUrl) {
        URL.revokeObjectURL(selectedImageUrl);
      }
    };
  }, [selectedImageUrl]);

  const handleSave: SubmitHandler<ProfileEditForm> = async (formValues) => {
    const formData = new FormData();
    formData.append("nickname", formValues.nickname.trim());
    const profileImage = formValues.profileImage?.[0];
    if (profileImage) {
      formData.append("profile_image", profileImage);
    }

    const result = await updateProfile(formData);
    if (result.success && result.content) {
      setLogin(result.content);
      navigate(ROUTES.MY_PAGE);
    }
  };

  return (
    <>
      <Header title="프로필 편집" />
      <form
        onSubmit={handleSubmit(handleSave)}
        className="flex flex-1 flex-col gap-5 bg-grey-bg px-5 pb-5 pt-5 overflow-y-auto"
      >
        <div className="flex flex-col items-center gap-7 justify-center app-card-ui">
          <div className="flex flex-col items-center gap-3">
            {/* 닉네임 */}
            <div className="relative">
              {previewUrl && (
                <img
                  src={previewUrl}
                  alt="프로필 이미지"
                  className="h-30 w-30 shrink-0 rounded-full object-cover"
                />
              )}
              <input
                type="file"
                accept="image/*"
                {...profileImageField}
                onChange={(event) => {
                  profileImageField.onChange(event);
                }}
                ref={(element) => {
                  profileImageRegisterRef(element);
                  fileInputRef.current = element;
                }}
                className="sr-only"
              />
              <button
                type="button"
                aria-label="프로필 이미지 변경"
                onClick={() => fileInputRef.current?.click()}
                className="
                  absolute bottom-2 right-2
                  flex h-9 w-9 items-center justify-center
                  rounded-full bg-[#222]
                  text-white shadow-md
                "
              >
                <FontAwesomeIcon
                  icon={faCamera}
                  className="text-xl"
                  aria-hidden="true"
                />
              </button>
            </div>
            {errors.profileImage?.message && (
              <p id="profile-image-validation-message" role="alert" className="text-small text-red-500">
                {errors.profileImage.message}
              </p>
            )}
            <button
              type="button"
              onClick={() => {
                resetField("profileImage");
                if (fileInputRef.current) {
                  fileInputRef.current.value = "";
                }
              }}
              className="app-btn"
            >
              기본 이미지로 변경
            </button>
          </div>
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
