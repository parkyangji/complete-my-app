import { useState } from "react"

interface GoalInputProps {
  onAddGoal: (content: string) => void
}

function GoalInput({ onAddGoal } : GoalInputProps) {
  const [inputValue, setInputValue] = useState("")

  const handleAddGoal = () => {
    const trimmedValue = inputValue.trim();
    if (!trimmedValue) return;
    onAddGoal(trimmedValue)
    setInputValue("")
  }

  return (
    <div className="flex items-start gap-5">
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            handleAddGoal();
          }
        }}
        aria-label="목표 입력"
        className="h-[118px] min-w-0 flex-1 rounded-[20px] border border-[#7A7A7A] bg-white px-6 text-[24px] leading-normal text-[#111111] outline-none transition placeholder:text-[#b4b4b4] focus:border-[#111111]"
      />
      <button
        type="button"
        className="flex h-[118px] w-[156px] shrink-0 items-center justify-center rounded-[20px] bg-black text-[32px] font-bold tracking-[-0.03em] text-white transition hover:bg-[#1b1b1b]"
        onClick={handleAddGoal}
      >
        <span className="whitespace-nowrap">추가</span>
      </button>
    </div>
  )
}

export default GoalInput
