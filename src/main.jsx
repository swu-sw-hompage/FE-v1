// 예전 홈페이지 주소면 라우터가 만들어지기 전에 새 주소로 바꾼다 (반드시 App보다 먼저).
import './utils/legacyRedirect'
// 학생 활동에서 새로고침하면 최신 연도로 연다 (마찬가지로 App보다 먼저).
import './utils/activityReload'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
