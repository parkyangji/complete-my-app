# 스토어 배포 전 보강

**상태: 진행 중 · 인증정보 로그 정리 완료.** 2027-01-01 사용자 완료 보고에 따라 로그 정리를 체크했습니다. 나머지 보강·운영 설정·배포 검증은 아직 완료 처리하지 않았습니다.

## 진행 순서

1. [x] **인증정보 로그 정리:** 배포 웹 빌드의 `console.log` 제거와 인증 오류의 고정 문구·예외 유형 기록에 이어, 2027-01-01 배포용 동기화에서 Capacitor 로그를 명시적으로 `none`으로 설정했습니다. 개발용은 `debug`를 유지합니다. 개발·배포 웹 빌드와 iOS 동기화, Xcode Release 시뮬레이터 재빌드·실행을 통과했습니다. 기존 로그인 복원과 사용자 로그아웃·재로그인 후 회원 홈 표시까지 `⚡️ To Native`·`⚡️ TO JS` 각 0건이며, 콘솔에서 인증 토큰·로그인 코드 URL은 발견되지 않았습니다. 실기기·TestFlight와 Android 네이티브 실행은 미검증입니다. [API 요청 훅](../../frontend/src/hooks/useAPIRequest.ts) · [빌드 설정](../../frontend/vite.config.ts) · [Capacitor 설정](../../frontend/capacitor.config.ts)
2. [ ] **탈퇴 완료·운영 재시도 확인:** 카카오 연결 해제 실패 후 최종 삭제까지 검증합니다. 운영 스케줄러 실행 여부, 장기 대기 감지·처리 기한·사용자 안내를 정합니다. [탈퇴 서비스](../../backend/app/Services/AuthService.php) · [스케줄러](../../backend/routes/console.php) · [운영 서비스 등록](deployment.md#추후-작업-운영-서비스-등록)
3. [ ] **외부 삭제 경로·개인정보 문서 정리:** Google Play용 웹 삭제 요청 경로를 준비하고, 운영자·문의처·보유/삭제 기준 등 문서의 미확정 내용을 확정합니다. 로그인 후에도 정책을 쉽게 열 수 있도록 하며, 남아 있는 자체 가입 경로의 전화번호 수집도 포함해 실제 처리와 스토어 신고를 맞춥니다. [법적 문서](../../docs/legal/README.md) · [가입 요청 검증](../../backend/app/Http/Requests/AuthRegisterRequest.php)
4. [ ] **iOS 로그인 방식 확정:** 카카오 유지 시 Apple 지침 4.8에 대응할 방법을 결정합니다. Apple 로그인 추가는 권고안이며 아직 확정·구현하지 않았습니다. 닉네임만 수집하거나 자체 로그인을 함께 두는 것으로 자동 면제된다고 판단하지 않습니다. [현재 로그인 화면](../../frontend/src/pages/Login.tsx)
5. [ ] **로그인 제공자 확장 시 계정·탈퇴 설계:** Apple 로그인을 선택하면 서버 인증 검증, 이메일 가리기·최초/재로그인, 토큰 철회·서버 알림을 함께 준비합니다. iOS·Android 간 동일 계정 이용과 기존 카카오 계정 연결 방식을 결정하고, 이메일·닉네임만으로 자동 병합하지 않습니다. [소셜 제공자](../../backend/app/Enums/SocialAccountType.php) · [인증과 계정 데이터](../features/account.md)
6. [ ] **양쪽 배포본 검증:** 취소·동의 거부·통신 실패·앱 종료/재실행·로그인 만료·계정 전환·로그아웃/탈퇴 후 위젯 정리를 확인합니다. 심사자가 실제 이용할 계정·접근 안내를 준비하고, iOS는 Release/TestFlight, Android는 Play 테스트 트랙에서 검증합니다. [앱 초기화](../../frontend/src/App.tsx) · [위젯 검증](../features/home-widget.md)
7. [ ] **Android 로그인 복원 준비:** Google이 예고한 2027년 4월 Zero-Tap Sign-In restoration 요구의 적용 범위를 출시 전에 재확인하고 Restore Credentials 연동·로그아웃/탈퇴 시 정리를 준비합니다. Google 로그인 추가 요구와는 별개이며 `allowBackup` 설정만으로 충족하지 않습니다.

## 정책 출처

- [Apple 지침 4.8](https://developer.apple.com/app-store/review/guidelines/#login-services): 소셜 로그인에 동등한 개인정보 보호 로그인 옵션을 요구합니다. 자체 계정 예외는 자체 로그인만 사용하는 경우입니다. 구체적인 심사 결과는 보장하지 않습니다.
- [Apple 계정 삭제 안내](https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion): 앱 내 삭제 시작, 지연 안내, Apple 로그인 토큰 철회·관련 서버 알림을 확인합니다.
- [Google 사용자 데이터 정책](https://support.google.com/googleplay/android-developer/answer/10144311?hl=ko): 앱 안팎의 삭제 요청 경로와 실제 데이터 삭제, 개인정보처리방침·데이터 보안 신고를 맞춥니다.
- [Google 심사 접근 안내](https://support.google.com/googleplay/android-developer/answer/9859455?hl=ko): 심사에 필요한 로그인 정보·추가 인증 안내를 제공합니다.
- [Google 로그인 복원 요구](https://support.google.com/googleplay/android-developer/answer/17492799?hl=en): 적용 대상·일정을 재확인합니다. Google 로그인 추가는 필수가 아닙니다.

## 검증 범위

2027-01-01 · 브리지 로그 보강 후 `npm run lint`, 셸 구문 검사 4개, Capacitor CLI 설정 로더의 `true`→`debug`·`false`/미지정→`none` 확인을 통과했습니다. `bash ios.dev.sh`와 `bash ios.prod.sh`로 각각 웹 빌드부터 iOS 동기화까지 수행했습니다. 생성 설정과 Xcode가 만든 Release 앱 내 설정의 `none`을 확인했고 iPhone 16·iOS 18.4 시뮬레이터에서 기존 로그인 복원·홈 표시와 브리지 로그 0건을 확인했습니다. 사용자가 직접 로그아웃·재로그인한 뒤에도 회원 홈이 표시되고 브리지 로그 각 0건, 인증 토큰 형식과 로그인 코드 URL 미출력을 확인했습니다. OS의 WebKit·키보드 진단 로그는 남습니다. 개발용 네이티브 로그 유지는 설정·동기화까지 확인했고 개발 앱 재실행은 하지 않았습니다.

2027-01-01 · 이번 갱신은 로그 정리의 사용자 완료 보고를 반영한 문서 변경입니다. 현재 작업 트리의 빌드·Capacitor 로그 설정, 앱 초기화·탈퇴 오류 로그와 기존 위키를 확인했습니다. 테스트·빌드·Release 실기기 로그 확인은 실행하지 않았습니다. iOS 후속 우선순위는 탈퇴 최종 삭제·운영 재시도 검증, 지침 4.8에 맞는 로그인 방식 확정, 개인정보 문서·App Privacy 신고 정리, Release/TestFlight·심사 제출 준비입니다. Apple 공식 지침과 계정 삭제·App Privacy·SDK 요구사항을 조회했으며, App Store Connect와 운영 서버 상태는 확인하지 않았습니다.

2027-01-01 · 기준 커밋 `3c4731d`의 작업 트리 · 기존 위키, 인증정보 로그·카카오 전용 탈퇴 분기와 공식 정책을 대조해 예정 작업을 기록했습니다. 앞선 분석에서는 카카오 로그인·탈퇴 테스트 31개·186개 검증이 통과했으며, 이번 문서 작업에서 테스트를 재실행하지 않았습니다. 상대 링크와 이번 작업 diff를 확인합니다. 운영 DB·스케줄러·개발자 콘솔·Android 실기기·배포용 서명은 이번 문서 작업에서 검증하지 않았습니다.

## 배포용 서명 준비 시점

배포용 서명 설정은 TestFlight나 App Store에 처음 업로드하기 직전에 해도 됩니다. 배포용 인증서를 이미 발급받았다면 `distribution.cer`를 더블클릭해 키체인에 설치해두면 됩니다. 단, 실제 서명에는 **해당 인증서와 짝인 개인 키도 같은 Mac의 키체인에 있어야 하며**, `.cer` 설치만으로 서명 준비가 끝났다고 판단하지 않습니다. [Apple 인증서 관리 안내](https://help.apple.com/xcode/mac/current/en.lproj/dev154b28f09.html)

Xcode의 **Team·Bundle Identifier·앱 기능 설정**은 개발 중 기기 테스트에도 사용하므로 이미 설정돼 있다면 그대로 유지합니다. 실제 배포 때 Archive의 서명·프로파일을 검증합니다. 이 문서는 `distribution.cer`의 발급·설치·개인 키 보유 상태를 확인한 기록은 아닙니다.
