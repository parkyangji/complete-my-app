import { SyncLoader } from "react-spinners"

function LoadingSpinner() {
  // pointer-events: none;을 하면 로딩 스피너의 터치가 막아져서 화면에 있는 요소가 클릭됨.
  // .loading-spinner-layer로 css animation을 적용하고, 0.3초 후 스피너가 보이도록 한다. (로딩이 0.3초 이상 걸릴 때만 스피너가 보이도록)
  return (
    <div id="loading-spinner" style={{ display: 'none' }}>
      {/* <div style={{  */}
      <div className="loading-spinner-layer" style={{ 
        display: 'flex', 
        position: 'fixed',
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 100,
        pointerEvents: 'auto' }}>
        <SyncLoader size={10} margin={3}/>
      </div>
    </div>
  )
}

export default LoadingSpinner
