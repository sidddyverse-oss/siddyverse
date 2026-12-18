import { Outlet } from 'react-router'
import HeartTransition from '../components/HeartTransition'
import { TreasureHuntHUD, TreasureHuntProvider } from '../components/TreasureHunt'
import { VinylPlayerHUD, VinylPlayerProvider } from '../components/VinylPlayer'
import { MobileAppChrome } from '../components/MobileAppChrome'

const Layout = () => {
  return (
    <VinylPlayerProvider>
      <TreasureHuntProvider>
        <MobileAppChrome />
        <HeartTransition>
          <Outlet />
        </HeartTransition>
        <TreasureHuntHUD />
        <VinylPlayerHUD />
      </TreasureHuntProvider>
    </VinylPlayerProvider>
  )
}

export default Layout
