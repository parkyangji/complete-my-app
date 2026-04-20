import { useLoginStore } from "../../store/useUserStore"

function HomeUser() {
  const loginUser = useLoginStore((state) => state.user);
  const isLoggedIn = useLoginStore((state) => state.isLoggedIn);

  return (
    isLoggedIn 
    && <section className="bg-white px-6 pb-5 pt-7">
        <h1 className="text-[1.3rem] font-bold leading-[1.3] tracking-[-0.03em] text-[#080808]">
          안녕하세요, {loginUser?.user.nickname ?? "000"}님
        </h1>
        <p className="mt-2 text-[0.95rem] font-medium leading-normal text-[#b1b1b1]">
          완벽한 하루를 만들어봐요!
        </p>
    </section>  
  )
}

export default HomeUser
