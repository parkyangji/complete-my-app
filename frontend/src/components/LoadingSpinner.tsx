import { SyncLoader } from "react-spinners"

function LoadingSpinner() {
  return (
    <div id="loading-spinner" className="hidden">
      <div className="pointer-events-auto fixed inset-0 z-100 flex items-center justify-center opacity-0 animate-show-loading-spinner">
        <SyncLoader size={10} margin={3}/>
      </div>
    </div>
  )
}

export default LoadingSpinner
