function RegisterComplete() {
  return (
      <>
        <div className="flex-1 px-5 pb-8 pt-7 overflow-y-auto">
          <h1 className="mb-7 text-sub-title font-bold leading-tight tracking-[-0.01em]">
            가입이 완료되었습니다.
          </h1>
        </div>
        <div className="px-6 pb-6 pt-3">
          <button
            type="submit"
            form="register"
            className="app-submit-btn"
          >
            가입하기
          </button>
        </div>
      </>
  );
}

export default RegisterComplete;
