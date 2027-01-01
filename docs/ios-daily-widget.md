# iOS 홈 화면 위젯

소형 위젯에서 앱 로고, 컨디션 선택, 목표 체크리스트를 표시합니다. 선택 버튼은 LOW, MID, HIGH 순서로 세로로 배치합니다. iOS 15·16에서는 위젯을 눌러 앱을 열고, iOS 17 이상에서는 위젯에서 직접 선택하거나 체크할 수 있습니다. 마지막 목표를 체크하면 기존 서버 정책에 따라 모두 체크된 목록이 다음 기록일이 시작되기 전까지 표시됩니다.

## 로컬 빌드

1. Laravel에 위젯 API가 있는 버전을 배포하거나 HTTPS 개발 서버에 연결합니다. iOS 빌드의 `VITE_API_URL`에는 HTTPS 서버 주소를 설정합니다.
2. `frontend`에서 `npm ci`를 실행한 뒤 저장소 루트에서 개발용은 `bash ios.dev.sh`, 배포 준비용은 `bash ios.prod.sh`를 실행합니다. 각 스크립트는 iOS 모드의 웹 빌드와 Capacitor 동기화까지만 수행하며, 개발용은 `console.log`를 유지하고 배포용은 제거합니다.
3. `frontend`에서 `npx cap open ios`로 Xcode 프로젝트를 엽니다. `App` 스킴에서 개발용은 Run의 Build Configuration을 Debug로, 배포용은 Archive의 Build Configuration을 Release로 설정합니다. 팀·서명을 확인한 뒤 직접 실행 또는 Product > Archive를 진행합니다. Xcode가 `DailyWidget.appex`를 앱에 포함하며, `App`과 `DailyWidget`의 최소 배포 버전이 모두 15.0인지 확인합니다.

스크립트는 네이티브 빌드·Archive·서명 발급·설치·업로드를 실행하지 않습니다. 다음 처리 순서는 각 스크립트의 `#` 주석과 마지막 안내를 따릅니다. 배포는 Organizer의 Distribute App에서 App Store 배포용 서명·프로파일을 확인한 뒤 업로드하고, App Store Connect에서 테스트 또는 심사를 진행합니다.

## 실기기 서명

1. Apple Developer에서 앱 `com.complete.myapp`과 위젯 `com.complete.myapp.DailyWidget`을 같은 팀에 등록합니다.
2. App Group `group.com.complete.myapp.widget`을 두 앱 ID에 추가합니다. 이 App Group은 화면 데이터 컨테이너 및 iOS의 공유 Keychain 접근 그룹으로 사용됩니다.
3. 두 타깃에 같은 팀을 선택하고 각각의 번들 ID와 App Group이 포함된 프로비저닝 프로파일을 설정합니다. 자동 서명을 사용한다면 두 타깃 모두에서 전환합니다. 같은 릴리스의 앱과 위젯 버전을 맞춥니다.
4. 앱을 설치한 뒤 홈 화면에서 **완벽주의 하루** 소형 위젯을 추가합니다. 기기를 처음 잠금 해제한 뒤 로그인하면 위젯이 계정 상태를 가져옵니다.

## 수동 확인

- 로그아웃, 목표 미설정, 서버 통신 실패가 확인되면 로고만 표시합니다.
- iOS 17 이상은 위젯에서 컨디션 선택, 개별 체크, 마지막 체크 후 완료 표시를 확인합니다. iOS 15·16은 같은 화면에서 앱으로 이동한 뒤 조작합니다.
- 앱에서 목표를 재설정한 뒤 예전 위젯 목표를 눌러 새 기록이 변경되지 않는지 확인합니다.
- 로그인 후 로그아웃하거나 계정을 바꿨을 때 예전 목표가 다시 표시되지 않는지 확인합니다.
- 실제 마감 시각 전후에 앱과 위젯의 기록일이 일치하는지 확인합니다. 시스템이 위젯 갱신 시점을 결정하므로 서버나 네트워크 상태가 바뀐 순간 즉시 전환되지는 않을 수 있습니다.
