import { SyncLoader } from "react-spinners"

function LoadingSpinner() {
  return (
    <div id="loading-spinner" style={{display: 'none'}}>
      <div style={{ 
        display: 'flex', 
        position: 'fixed',
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100,
        pointerEvents: 'none',
        background: '#ffffff' }}>
        <SyncLoader size={10} margin={3}/>
      </div>
    </div>
  )
}

export default LoadingSpinner