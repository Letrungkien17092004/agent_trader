import { lazy, Suspense } from 'react'
import { createBrowserRouter } from 'react-router-dom'

const Home = lazy(() => import('../pages/Home'))

const HomeWithSuspense = () => (
  <Suspense fallback={<div>Loading...</div>}>
    <Home />
  </Suspense>
)

export const router = createBrowserRouter([
  {
    path: '/',
    element: <HomeWithSuspense />,
  },
])