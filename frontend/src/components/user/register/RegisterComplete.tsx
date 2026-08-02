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
            className=" h-16 w-full rounded-[10px] bg-black text-title font-bold leading-8 text-white"
          >
            가입하기
          </button>
        </div>
      </>
  );
}

export default RegisterComplete;
