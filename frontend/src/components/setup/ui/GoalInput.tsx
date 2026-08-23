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
    <div className="flex items-start gap-3">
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
        className="h-14 min-w-0 flex-2 rounded-[10px] border border-[#7A7A7A] bg-white px-4 text-[16px] leading-normal text-[#111111] outline-none transition placeholder:text-[#b4b4b4] focus:border-[#111111]"
      />
      <button
        type="button"
        className="app-submit-btn"
        onClick={handleAddGoal}
      >
        추가
      </button>
    </div>
  )
}

export default GoalInput
