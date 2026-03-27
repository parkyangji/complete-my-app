import { useState } from "react"

interface GoalInputProps {
  onAddGoal: (content: string) => void
}

function GoalInput({ onAddGoal } : GoalInputProps) {
  const [inputValue, setInputValue] = useState("")

  const handleAddGoal = () => {
    const trimmedValue = inputValue.trim();
    if (!trimmedValue) return console.log("handleAddGoal - return");
    onAddGoal(trimmedValue)
    setInputValue("")
  }

  return (
    <div className="self-stretch flex flex-col justify-start items-start gap-2.5">
      <div className="self-stretch h-14 bg-white inline-flex justify-start items-start gap-2.5">
        <input type="text" value={inputValue}
          className="flex-1 self-stretch relative rounded-[10px] border border-stone-500"
          onChange={(e) => setInputValue(e.target.value)}
        />
        <button className="h-full px-5 py-3.5 bg-black rounded-[10px] flex justify-center items-center overflow-hidden"
          onClick={() => handleAddGoal()}>
          <span className="text-white text-base font-semibold whitespace-nowrap">추가</span>
        </button>
      </div>
    </div>
  )
}

export default GoalInput